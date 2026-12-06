import 'dotenv/config';
import {fileURLToPath} from 'node:url';
import express from 'express';import mongoose from 'mongoose';import bcrypt from 'bcryptjs';import jwt from 'jsonwebtoken';import crypto from 'node:crypto';import nodemailer from 'nodemailer';import Razorpay from 'razorpay';import cron from 'node-cron';import rateLimit from 'express-rate-limit';import {catalog,quote,statuses} from './catalog.js';
const E=process.env; if(!E.JWT_SECRET||E.JWT_SECRET.length<32)throw Error('JWT_SECRET must be at least 32 characters');
if(!E.MONGO_URI)throw Error('MONGO_URI is required');
await mongoose.connect(E.MONGO_URI);
const User=mongoose.model('User',new mongoose.Schema({email:{type:String,unique:true},password:String,role:{type:String,default:'user'},verified:Boolean,token:String,expires:Date,purpose:String}));
const Stock=mongoose.model('Stock',new mongoose.Schema({name:{type:String,unique:true},quantity:Number,threshold:Number,alerted:Boolean}));
const Order=mongoose.model('Order',new mongoose.Schema({user:String,items:[String],amount:Number,gateway:{type:String,unique:true},paid:{type:Boolean,default:false},status:String},{timestamps:true}));
await Promise.all([User.init(),Stock.init(),Order.init()]);
for(const name of Object.values(catalog).flat())await Stock.updateOne({name},{$setOnInsert:{quantity:50,threshold:20,alerted:false}},{upsert:true});
if(E.ADMIN_EMAIL&&E.ADMIN_PASSWORD){if(E.ADMIN_PASSWORD.length<12)throw Error('Admin password too short');await User.updateOne({email:E.ADMIN_EMAIL.toLowerCase()},{$setOnInsert:{password:await bcrypt.hash(E.ADMIN_PASSWORD,12),role:'admin',verified:true}},{upsert:true});}
if(Boolean(E.SMTP_USER)!==Boolean(E.SMTP_PASS))throw Error('Set both SMTP_USER and SMTP_PASS, or neither for a local SMTP sink');
const mail=nodemailer.createTransport({
  host:E.SMTP_HOST,port:Number(E.SMTP_PORT||587),secure:Number(E.SMTP_PORT)===465,
  ...(E.SMTP_USER?{auth:{user:E.SMTP_USER,pass:E.SMTP_PASS}}:{})
});
const send=(to,subject,text)=>mail.sendMail({from:E.MAIL_FROM,to,subject,text});
const hash=t=>crypto.createHash('sha256').update(t).digest('hex');
async function issue(u,purpose){let t=crypto.randomBytes(32).toString('hex');u.token=hash(t);u.purpose=purpose;u.expires=new Date(Date.now()+3600000);await u.save();const link=new URL('/',E.APP_URL||'http://localhost:5173');link.searchParams.set('action',purpose);link.searchParams.set('token',t);await send(u.email,purpose,'Open '+link.href);}
const gateway=E.RAZORPAY_KEY_ID?.startsWith('rzp_test_')&&E.RAZORPAY_KEY_SECRET
  ? new Razorpay({key_id:E.RAZORPAY_KEY_ID,key_secret:E.RAZORPAY_KEY_SECRET}) : null;
const paymentUnavailable=res=>res.status(503).json({error:'Razorpay test credentials required'});
const app=express();app.use(express.json({limit:'32kb'}));app.use('/api',rateLimit({windowMs:60000,limit:120}));const authLimit=rateLimit({windowMs:900000,limit:20});
const email=b=>String(b.email||'').trim().toLowerCase();const valid=p=>typeof p==='string'&&p.length>=12&&Buffer.byteLength(p)<=72;
function guard(role){return(req,res,next)=>{try{req.user=jwt.verify((req.headers.authorization||'').replace(/^Bearer /,''),E.JWT_SECRET,{algorithms:['HS256']});if(req.user.role!==role)return res.sendStatus(403);next()}catch{return res.sendStatus(401)}}}
app.post('/api/register',authLimit,async(req,res)=>{let e=email(req.body),p=req.body.password;if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)||!valid(p))return res.status(400).json({error:'Valid email and 12-character password required'});let u=await User.findOne({email:e});if(u)return res.status(409).json({error:'Account already exists'});u=await User.create({email:e,password:await bcrypt.hash(p,12),verified:false});await issue(u,'verify');res.json({message:'Check your email'});});
app.post('/api/forgot',authLimit,async(req,res)=>{let u=await User.findOne({email:email(req.body),role:'user'});if(u)await issue(u,u.verified?'reset':'verify');res.json({message:'If eligible, check your email'});});
app.post('/api/token',authLimit,async(req,res)=>{let {token,action,password}=req.body;if(typeof token!=='string'||!['verify','reset'].includes(action))return res.sendStatus(400);let update={verified:true,token:null,purpose:null,expires:null};if(action==='reset'){if(!valid(password))return res.sendStatus(400);update.password=await bcrypt.hash(password,12)}let u=await User.findOneAndUpdate({token:hash(token),purpose:action,expires:{$gt:new Date()},role:'user'},{$set:update});if(!u)return res.sendStatus(400);res.json({message:'Success. Sign in.'});});
for(const role of ['user','admin'])app.post('/api/login/'+role,authLimit,async(req,res)=>{let u=await User.findOne({email:email(req.body),role});if(!u||!u.verified||typeof req.body.password!=='string'||!await bcrypt.compare(req.body.password,u.password))return res.status(401).json({error:'Invalid credentials or unverified account'});res.json({token:jwt.sign({sub:String(u._id),role},E.JWT_SECRET,{expiresIn:'1h',algorithm:'HS256'})});});
app.get('/api/catalog',(_,res)=>res.json(catalog));
 feat/level-3-web-development
app.post('/api/checkout',guard('user'),async(req,res)=>{let q=quote(req.body);if(!gateway)return paymentUnavailable(res);let g=await gateway.orders.create({amount:q.amount,currency:'INR'});await Order.create({user:req.user.sub,items:q.items,amount:q.amount,gateway:g.id});res.json({id:g.id,amount:q.amount,key:E.RAZORPAY_KEY_ID});});

app.post('/api/checkout',guard('user'),async(req,res)=>{
  const q=quote(req.body);
  if(!gateway)return paymentUnavailable(res);
  const available=await Stock.find({name:{$in:q.items}}).select('name quantity').lean();
  const quantities=new Map(available.map(item=>[item.name,item.quantity]));
  const unavailable=q.items.filter(name=>!(quantities.get(name)>=1));
  if(unavailable.length)return res.status(409).json({error:'Out of stock: '+unavailable.join(', ')+'. Choose a different ingredient before paying.'});
  // This is a preflight, not a reservation. Confirmation rechecks stock transactionally.
  const order=await gateway.orders.create({amount:q.amount,currency:'INR'});
  await Order.create({user:req.user.sub,items:q.items,amount:q.amount,gateway:order.id});
  res.json({id:order.id,amount:q.amount,key:E.RAZORPAY_KEY_ID});
});
 main
app.post('/api/confirm',guard('user'),async(req,res)=>{if(!gateway)return paymentUnavailable(res);let {razorpay_order_id:id,razorpay_payment_id:pid,razorpay_signature:sig}=req.body;if(![id,pid,sig].every(x=>typeof x==='string'))return res.sendStatus(400);let expected=crypto.createHmac('sha256',E.RAZORPAY_KEY_SECRET).update(id+'|'+pid).digest('hex');if(sig.length!==expected.length||!crypto.timingSafeEqual(Buffer.from(sig),Buffer.from(expected)))return res.sendStatus(400);let payment=await gateway.payments.fetch(pid);if(payment.order_id!==id||payment.status!=='captured')return res.status(409).json({error:'Payment not captured'});await mongoose.connection.transaction(async session=>{let o=await Order.findOne({gateway:id,user:req.user.sub}).session(session);if(!o||payment.amount!==o.amount||payment.currency!=='INR')throw Error('Invalid order');if(o.paid)return;for(let name of o.items){let s=await Stock.updateOne({name,quantity:{$gte:1}},{$inc:{quantity:-1}},{session});if(!s.modifiedCount)throw Error('Stock unavailable; contact support for refund');}o.paid=true;o.status=statuses[0];await o.save({session});});res.json({message:'Order confirmed'});});
app.get('/api/orders',guard('user'),async(req,res)=>res.json(await Order.find({user:req.user.sub,paid:true})));
app.get('/api/admin/orders',guard('admin'),async(_,res)=>res.json(await Order.find({paid:true})));
app.get('/api/admin/stock',guard('admin'),async(_,res)=>res.json(await Stock.find()));
app.patch('/api/admin/stock/:id',guard('admin'),async(req,res)=>{let {quantity,threshold}=req.body;if(![quantity,threshold].every(x=>Number.isSafeInteger(x)&&x>=0))return res.sendStatus(400);res.json(await Stock.findByIdAndUpdate(req.params.id,{$set:{quantity,threshold,alerted:false}},{new:true}));});
app.patch('/api/admin/orders/:id',guard('admin'),async(req,res)=>{let status=req.body.status,i=statuses.indexOf(status);if(i<1)return res.sendStatus(400);let o=await Order.findOneAndUpdate({_id:req.params.id,paid:true,status:statuses[i-1]},{$set:{status}},{new:true});if(!o)return res.sendStatus(409);res.json(o);});
if(E.ADMIN_EMAIL)cron.schedule(E.STOCK_ALERT_SCHEDULE||'*/5 * * * *',async()=>{try{for(let s of await Stock.find({$expr:{$lt:['$quantity','$threshold']},alerted:false})){await send(E.ADMIN_EMAIL,'Low stock: '+s.name,'Remaining: '+s.quantity);await Stock.updateOne({_id:s._id},{$set:{alerted:true}})}}catch(e){console.error('Stock alert failed',e.message)}});
app.use((err,req,res,next)=>{console.error(err.message);res.status(400).json({error:'Request could not be completed. Contact support if charged.'})});
app.use('/api',(_req,res)=>res.status(404).json({error:'Not found'}));
app.use(express.static(fileURLToPath(new URL('./dist/',import.meta.url))));
app.listen(Number(E.PORT||3001),E.HOST||'127.0.0.1');
