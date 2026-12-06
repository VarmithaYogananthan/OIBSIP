import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
 feat/level-3-web-development
import {randomBytes} from 'node:crypto';

import {createHmac, randomBytes} from 'node:crypto';
 main
import {once} from 'node:events';
import {createServer} from 'node:net';
import {setTimeout as delay} from 'node:timers/promises';
import mongoose from 'mongoose';
import {SMTPServer} from 'smtp-server';
 feat/level-3-web-development
import {fileURLToPath} from 'node:url';
import {fixtureKey, fixtureSecret, paymentIdFor} from './fixtures/razorpay-mock.mjs';

const mocked = process.argv.includes('--mock-gateway');
 main

// Never use an existing database or an external SMTP account for this test.
const mongoUrl = new URL(process.env.MONGO_SMOKE_URI || 'mongodb://127.0.0.1:27017/?replicaSet=rs0&directConnection=true');
assert.equal(mongoUrl.protocol, 'mongodb:');
assert.match(mongoUrl.hostname, /^(127\.0\.0\.1|localhost)$/);
assert.ok(!mongoUrl.username && !mongoUrl.password, 'Use an isolated local replica set without credentials');
mongoUrl.pathname = '/pizzacraft_smoke_' + randomBytes(8).toString('hex');

const customer = 'customer@example.test';
const admin = 'admin@example.test';
const password = 'sample-customer-pass1';
const reset = 'sample-customer-pass2';
const adminPassword = 'sample-admin-pass123';
const mailbox = [];
const smtp = new SMTPServer({
  disabledCommands: ['AUTH', 'STARTTLS'],
  disableReverseLookup: true,
  onData(stream, session, callback) {
    let raw = '';
    stream.setEncoding('utf8').on('data', chunk => raw += chunk);
    stream.on('error', callback);
    stream.on('end', () => {
      mailbox.push({raw, to: session.envelope.rcptTo.map(x => x.address)});
      callback();
    });
  },
});
function waitFor(test, label, timeout = 15000) {
  return (async () => {
    const end = Date.now() + timeout;
    while (Date.now() < end) {
      const result = await test();
      if (result) return result;
      await delay(150);
    }
    assert.fail('Timed out waiting for ' + label);
  })();
}
async function freePort() {
  const socket = createServer();
  socket.listen(0, '127.0.0.1');
  await once(socket, 'listening');
  const {port} = socket.address();
  await new Promise(resolve => socket.close(resolve));
  return port;
}
let app;
let exit;
try {
  await new Promise((resolve, reject) => {
    smtp.once('error', reject);
    smtp.listen(0, '127.0.0.1', resolve);
  });
  const port = await freePort();
  const origin = 'http://127.0.0.1:' + port;
 feat/level-3-web-development
  app = spawn(process.execPath, ['server.js'], {

  const args = mocked ? ['--import', fileURLToPath(new URL('./fixtures/mock-gateway-loader.mjs', import.meta.url)), 'server.js'] : ['server.js'];
  app = spawn(process.execPath, args, {
 main
    stdio: ['ignore', 'inherit', 'inherit'],
    env: {
      ...process.env, MONGO_URI: mongoUrl.href, PORT: String(port), HOST: '127.0.0.1',
      APP_URL: origin, JWT_SECRET: randomBytes(32).toString('hex'),
      SMTP_HOST: '127.0.0.1', SMTP_PORT: String(smtp.server.address().port),
      SMTP_USER: '', SMTP_PASS: '', MAIL_FROM: 'no-reply@example.test',
      ADMIN_EMAIL: admin, ADMIN_PASSWORD: adminPassword, STOCK_ALERT_SCHEDULE: '*/1 * * * * *',
 feat/level-3-web-development
      RAZORPAY_KEY_ID: '', RAZORPAY_KEY_SECRET: '',

      RAZORPAY_KEY_ID: mocked ? fixtureKey : '', RAZORPAY_KEY_SECRET: mocked ? fixtureSecret : '',
 main
    }
  });
  exit = once(app, 'exit');
  await waitFor(async () => {
    if (app.exitCode !== null) assert.fail('Server exited with ' + app.exitCode);
    return fetch(origin + '/api/catalog', {signal: AbortSignal.timeout(1000)}).then(r => r.ok).catch(() => false);
  }, 'PizzaCraft');
  const req = async (path, {method = 'GET', body, token, status = 200} = {}) => {
    const r = await fetch(origin + '/api/' + path, {
      method, signal: AbortSignal.timeout(6000),
      headers: {...(body ? {'content-type': 'application/json'} : {}), ...(token ? {authorization: 'Bearer ' + token} : {})},
      body: body ? JSON.stringify(body) : undefined,
    });
    assert.equal(r.status, status, path + ' HTTP status');
    return r.json().catch(() => null);
  };
  async function readEmail(action) {
    const message = await waitFor(() => mailbox.find(m => m.to.includes(customer) && m.raw.includes('Subject: ' + action)), action + ' email');
    const decoded = message.raw.replace(/=\r?\n/g, '').replace(/=3D/gi, '=');
    const link = new URL(decoded.match(/https?:\/\/[^\s<]+/)[0]);
    assert.equal(link.origin, origin);
    assert.equal(link.searchParams.get('action'), action);
    assert.match(link.searchParams.get('token') || '', /^[a-f0-9]{64}$/);
    return link.searchParams.get('token');
  }

  const home = await fetch(origin);
  assert.equal(home.status, 200);
  assert.match(await home.text(), /PizzaCraft/);
  const {base, sauce} = await req('catalog');
  assert.equal(base.length, 5);
  assert.equal(sauce.length, 5);
  await req('register', {method:'POST', body:{email:customer, password}});
  await req('token', {method:'POST', body:{action:'verify', token:await readEmail('verify')}});
  const login = (email, password, role='user') => req('login/' + role, {method:'POST', body:{email,password}});
  const user = (await login(customer, password)).token;
  assert.equal((await req('orders', {token:user})).length, 0);
  await req('forgot', {method:'POST', body:{email:customer}});
  await req('token', {method:'POST', body:{action:'reset', token:await readEmail('reset'), password:reset}});
  const updated = (await login(customer, reset)).token;
  assert.ok(updated);
  console.log('PASS: registration, SMTP verification, sign-in and password reset');

 feat/level-3-web-development
  await req('checkout', {method:'POST', token:updated, status:503,
    body:{base:base[0], sauce:sauce[0], cheese:'Mozzarella', vegetable:[]}});
  console.log('PASS: checkout reports missing test credentials without placing an order');

  const pizza = {base:base[0], sauce:sauce[0], cheese:'Mozzarella', vegetable:['Onion', 'Pepper']};
  if (!mocked) {
    await req('checkout', {method:'POST', token:updated, status:503, body:pizza});
    console.log('PASS: checkout reports missing test credentials without placing an order');
  }
 main

  const adminToken = (await login(admin, adminPassword, 'admin')).token;
  assert.ok(adminToken);
  const stock = await req('admin/stock', {token:adminToken});
  const item = stock.find(x => x.name === 'Classic');
  assert.ok(item);
  await req('admin/stock/' + item._id, {method:'PATCH', token:adminToken, body:{quantity:2,threshold:3}});
  const low = () => mailbox.filter(m => m.to.includes(admin) && m.raw.includes('Subject: Low stock: Classic'));
  await waitFor(() => low().length, 'low-stock alert');
  await delay(2200);
  assert.equal(low().length, 1);
  const after = await req('admin/stock', {token:adminToken});
  assert.equal(after.find(x => x._id === item._id).quantity, 2);
  console.log('PASS: admin sign-in, stock update, and a single SMTP low-stock alert');
 feat/level-3-web-development


  if (mocked) {
    await req('admin/stock/' + item._id, {method:'PATCH', token:adminToken, body:{quantity:0,threshold:0}});
    const unavailable = await req('checkout', {method:'POST', token:updated, status:409, body:pizza});
    assert.match(unavailable.error, /Out of stock: Classic/);
    await req('admin/stock/' + item._id, {method:'PATCH', token:adminToken, body:{quantity:2,threshold:0}});
    const inventory = async () => new Map((await req('admin/stock', {token:adminToken})).map(entry => [entry.name, entry.quantity]));
    const beforeOrder = await inventory();
    const started = await req('checkout', {method:'POST', token:updated, body:pizza});
    assert.equal(started.id, 'order_fixture_1', 'unavailable checkout never creates a gateway order');
    assert.equal(started.key, fixtureKey);
    assert.equal(started.amount, 40000);
    assert.deepEqual(await req('orders', {token:updated}), [], 'unpaid order hidden from customer');
    assert.deepEqual(await req('admin/orders', {token:adminToken}), [], 'unpaid order hidden from kitchen');
    assert.deepEqual(await inventory(), beforeOrder, 'starting checkout does not decrement stock');
    const paymentId = paymentIdFor(started.id);
    const completion = {
      razorpay_order_id: started.id,
      razorpay_payment_id: paymentId,
      razorpay_signature: createHmac('sha256', fixtureSecret).update(started.id + '|' + paymentId).digest('hex'),
    };
    assert.equal((await req('confirm', {method:'POST', token:updated, body:completion})).message, 'Order confirmed');
    const ingredients = [pizza.base, pizza.sauce, pizza.cheese, ...pizza.vegetable];
    const afterOrder = new Map([...beforeOrder].map(([name, quantity]) => [name, quantity - Number(ingredients.includes(name))]));
    assert.deepEqual(await inventory(), afterOrder, 'exactly one of each selected ingredient is deducted');
    await req('confirm', {method:'POST', token:updated, body:completion});
    assert.deepEqual(await inventory(), afterOrder, 'repeated confirmation does not deduct again');
    const [order, ...extra] = await req('orders', {token:updated});
    assert.equal(extra.length, 0);
    assert.deepEqual(order.items, ingredients);
    assert.equal(order.status, 'Order Received');
    assert.equal((await req('admin/orders', {token:adminToken})).find(o => o._id === order._id).status, 'Order Received');
    for (const status of ['In Kitchen', 'Sent to Delivery']) {
      await req('admin/orders/' + order._id, {method:'PATCH', token:adminToken, body:{status}});
      assert.equal((await req('orders', {token:updated}))[0].status, status);
    }
    console.log('PASS: stock preflight, local mocked payment confirmation, exactly-once stock deduction, and customer-visible order status changes');
  }
 main
} finally {
  if (app && app.exitCode === null) {
    app.kill('SIGTERM');
    await exit;
  }
  try {
    const conn = await mongoose.createConnection(mongoUrl.href, {serverSelectionTimeoutMS:2500}).asPromise();
    try { await conn.dropDatabase(); } finally { await conn.close(); }
  } finally {
    await new Promise(resolve => smtp.close(resolve));
  }
}
