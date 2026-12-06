 feat/level-3-web-development
import React,{useState,useEffect} from 'react';import{createRoot}from'react-dom/client';import{catalog,quote,statuses}from'./catalog.js';import './style.css';
const menu=[
  {name:'Classic Margherita',base:'Classic',sauce:'Tomato',cheese:'Mozzarella',vegetable:[]},
  {name:'BBQ Pan',base:'Pan',sauce:'BBQ',cheese:'Mozzarella',vegetable:[]},
  {name:'Garden Pesto',base:'Whole wheat',sauce:'Pesto',cheese:'Mozzarella',vegetable:['Onion','Pepper']}
];
function App(){const [token,T]=useState(''),[role,R]=useState('user'),[email,E]=useState(''),[password,P]=useState(''),[msg,M]=useState(''),[orders,O]=useState([]),[stock,S]=useState([]),[pizza,Z]=useState({base:catalog.base[0],sauce:catalog.sauce[0],cheese:catalog.cheese[0],vegetable:[]}),[review,V]=useState(false);const params=new URLSearchParams(location.search);async function api(path,method='GET',body){let r=await fetch('/api/'+path,{method,headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},body:body?JSON.stringify(body):undefined});let data=await r.json().catch(()=>({}));if(!r.ok)throw Error(data.error||'Request failed: '+r.status);return data}async function run(fn){try{M('');await fn()}catch(e){M(e.message)}}async function refresh(){O(await api(role==='admin'?'admin/orders':'orders'));if(role==='admin')S(await api('admin/stock'))}useEffect(()=>{if(!token)return;run(refresh);let i=setInterval(()=>run(refresh),5000);return()=>clearInterval(i)},[token,role]);async function checkout(){let g=await api('checkout','POST',pizza);if(!window.Razorpay)await new Promise((resolve,reject)=>{let s=document.createElement('script');s.src='https://checkout.razorpay.com/v1/checkout.js';s.onload=resolve;s.onerror=()=>{s.remove();reject(Error('Could not load Razorpay test checkout. Try again.'))};document.head.append(s)});new window.Razorpay({key:g.key,order_id:g.id,amount:g.amount,currency:'INR',name:'PizzaCraft',handler:result=>run(async()=>{await api('confirm','POST',result);V(false);await refresh()})}).open()}
return <main><header><b>PizzaCraft.</b>{token&&<button onClick={()=>{T('');O([]);S([])}}>Sign out</button>}</header><h1>{token?role==='admin'?'Kitchen control':'Build your perfect pizza':'Fresh from the oven.'}</h1><p role="status">{msg}</p>{!token?<section><label>Account type <select value={role} onChange={e=>R(e.target.value)}><option value="user">Customer</option><option value="admin">Admin</option></select></label><label>Email <input type="email" value={email} onChange={e=>E(e.target.value)}/></label><label>Password <input type="password" value={password} onChange={e=>P(e.target.value)}/></label><button onClick={()=>run(async()=>T((await api('login/'+role,'POST',{email,password})).token))}>Sign in</button>{role==='user'&&<><button onClick={()=>run(async()=>M((await api('register','POST',{email,password})).message))}>Register</button><button onClick={()=>run(async()=>M((await api('forgot','POST',{email})).message))}>Forgot password</button></>}{params.has('token')&&<button onClick={()=>run(async()=>{M((await api('token','POST',{token:params.get('token'),action:params.get('action'),password})).message);history.replaceState(null,'','/')})}>Confirm {params.get('action')}</button>}</section>:<>{role==='user'?<section><h2>Pizza menu</h2>{menu.map(({name,...recipe})=><button key={name} onClick={()=>{Z(recipe);V(false)}}>{name}</button>)}<h2>Customize</h2>{['base','sauce','cheese'].map(k=><label key={k}>{k}<select value={pizza[k]} onChange={e=>{Z({...pizza,[k]:e.target.value});V(false)}}>{catalog[k].map(v=><option key={v}>{v}</option>)}</select></label>)}<fieldset><legend>Vegetables</legend>{catalog.vegetable.map(v=><label key={v}><input type="checkbox" checked={pizza.vegetable.includes(v)} onChange={e=>{Z({...pizza,vegetable:e.target.checked?[...pizza.vegetable,v]:pizza.vegetable.filter(x=>x!==v)});V(false)}}/>{v}</label>)}</fieldset><button onClick={()=>V(true)}>Review order</button>{review&&<article><h3>Order summary</h3><p>{quote(pizza).items.join(' · ')}</p><p>₹{quote(pizza).amount/100}</p><button onClick={()=>run(checkout)}>Pay in test mode</button></article>}</section>:<section><h2>Inventory</h2>{stock.map(s=><form key={s._id} onSubmit={e=>{e.preventDefault();let d=new FormData(e.currentTarget);run(async()=>{await api('admin/stock/'+s._id,'PATCH',{quantity:Number(d.get('quantity')),threshold:Number(d.get('threshold'))});await refresh()})}}><b>{s.name} ({s.quantity})</b><label>Stock<input name="quantity" type="number" min="0" defaultValue={s.quantity} required/></label><label>Alert threshold<input name="threshold" type="number" min="0" defaultValue={s.threshold} required/></label><button>Update</button></form>)}</section>}<section><h2>Orders</h2>{!orders.length&&<p>No confirmed orders yet.</p>}{orders.map(o=><article key={o._id}><p>{o.items.join(' · ')}</p><strong>{o.status}</strong>{role==='admin'&&statuses.indexOf(o.status)<2&&<button onClick={()=>run(async()=>{await api('admin/orders/'+o._id,'PATCH',{status:statuses[statuses.indexOf(o.status)+1]});await refresh()})}>Advance status</button>}</article>)}</section></>}</main>}createRoot(document.getElementById('root')).render(<App/>);

import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { catalog, quote, statuses } from './catalog.js';
import pizzaArt from './pizza.svg';
import './style.css';

const menu = [
  { name: 'Classic Margherita', note: 'The original', theme: 'tomato', base: 'Classic', sauce: 'Tomato', cheese: 'Mozzarella', vegetable: [] },
  { name: 'BBQ Pan', note: 'Smoky & rich', theme: 'bbq', base: 'Pan', sauce: 'BBQ', cheese: 'Mozzarella', vegetable: [] },
  { name: 'Garden Pesto', note: 'Herby & bright', theme: 'pesto', base: 'Whole wheat', sauce: 'Pesto', cheese: 'Mozzarella', vegetable: ['Onion', 'Pepper'] },
];
const freshPizza = () => ({ base: catalog.base[0], sauce: catalog.sauce[0], cheese: catalog.cheese[0], vegetable: [] });
const money = (amount) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2, minimumFractionDigits: 0 }).format(amount / 100);

function Icon({ name, size = 20 }) {
  const paths = {
    slice: <><path d="M4 4c5-2 11-2 16 0l-8 16L4 4Z"/><path d="M6 8c4-1.5 8-1.5 12 0"/><path d="M10 11h.02m4 2h.02m-2 3h.02" strokeWidth="2.5"/></>,
    arrow: <path d="M4 12h15m-6-6 6 6-6 6"/>,
    check: <path d="m5 12 4 4L19 6"/>,
    box: <><path d="m4 8 8-4 8 4v9l-8 4-8-4V8Z"/><path d="m4 8 8 4 8-4m-8 4v9"/></>,
    leaf: <><path d="M5 19c4-7 7-8 13-13"/><path d="M7 16C3 8 11 4 20 4c0 9-4 16-13 12Z"/></>,
    clock: <><circle cx="12" cy="12" r="8"/><path d="M12 8v5l3 2"/></>,
  };
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>;
}

function Notice({ notice }) {
  if (!notice) return null;
  return <p className={'notice notice--' + notice.kind} role={notice.kind === 'error' ? 'alert' : 'status'}>{notice.text}</p>;
}

async function request(path, { token = '', method = 'GET', body, signal } = {}) {
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = 'Bearer ' + token;
  const response = await fetch('/api/' + path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body), signal });
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const error = new Error(data?.error || ({ 400: 'Please check the information and try again.', 401: 'Your session ended. Please sign in again.', 403: 'This account cannot perform that action.', 409: 'Something changed. Refresh and try again.', 429: 'Too many requests. Please wait a moment.' })[response.status] || 'The kitchen is not reachable right now. Try again shortly.');
    error.status = response.status;
    throw error;
  }
  if (data === null) throw new Error('The kitchen is not reachable right now. Try again shortly.');
  return data;
}

function Header({ session, signOut }) {
  return <header className="topbar"><div className="shell topbar__inner">
    <div className="brand"><span className="brand__icon"><Icon name="slice" size={23}/></span><span>PizzaCraft<span className="brand__dot">.</span><small>THE PIZZA STUDIO</small></span></div>
    <div className="topbar__end">
      <span className="mode-badge"><span/> Test kitchen</span>
      {session && <button type="button" className="button button--subtle button--small" onClick={signOut}>Sign out</button>}
    </div>
  </div></header>;
}

function WelcomeArt() {
  return <div className="welcome-art">
    <span className="welcome-art__kicker">THE PIZZACRAFT STUDIO</span>
    <img src={pizzaArt} alt="" width="640" height="620"/>
    <div className="welcome-art__caption"><span>01 / THE ORIGINAL</span><span>CLASSIC MARGHERITA</span></div>
  </div>;
}

function Auth({ onSession, initialNotice }) {
  const readLink = () => {
    const query = new URLSearchParams(window.location.search);
    const action = query.get('action');
    const token = query.get('token');
    return token && ['verify', 'reset'].includes(action) ? { action, token } : null;
  };
  const [link, setLink] = useState(readLink);
  const [mode, setMode] = useState('signin');
  const [role, setRole] = useState('user');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [notice, setNotice] = useState(initialNotice);
  const [busy, setBusy] = useState(false);

  function changeMode(next) {
    if (link) {
      const url = new URL(window.location.href);
      url.searchParams.delete('action');
      url.searchParams.delete('token');
      window.history.replaceState(null, '', url.pathname + url.search + url.hash);
      setLink(null);
    }
    if (next !== 'signin') setRole('user');
    setPassword('');
    setShow(false);
    setNotice(null);
    setMode(next);
  }

  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setNotice(null);
    try {
      if (link) {
        const result = await request('token', { method: 'POST', body: { action: link.action, token: link.token, ...(link.action === 'reset' ? { password } : {}) } });
        changeMode('signin');
        setNotice({ kind: 'success', text: result.message });
      } else if (mode === 'signin') {
        const result = await request('login/' + role, { method: 'POST', body: { email: email.trim(), password } });
        onSession({ role, token: result.token, email: email.trim() });
      } else {
        const signup = mode === 'register';
        const result = await request(signup ? 'register' : 'forgot', { method: 'POST', body: { email: email.trim(), ...(signup ? { password } : {}) } });
        setPassword('');
        setNotice({ kind: 'success', text: result.message });
      }
    } catch (error) {
      setNotice({ kind: 'error', text: error.message });
    } finally {
      setBusy(false);
    }
  }

  const title = link ? (link.action === 'verify' ? 'Verify your email' : 'Choose a new password') : ({ signin: 'Welcome back', register: 'Create your account', forgot: 'Reset your password' })[mode];
  const description = link ? (link.action === 'verify' ? 'Confirm your email address to get started.' : 'Use a new password of at least 12 characters.') : ({ signin: 'Sign in to build an order or manage the kitchen.', register: 'Make your first pizza after confirming your email.', forgot: 'Enter your account email to request a reset link.' })[mode];
  const button = link ? (link.action === 'verify' ? 'Verify email' : 'Save new password') : ({ signin: 'Sign in', register: 'Create account', forgot: 'Send reset link' })[mode];
  const needsPassword = link ? link.action === 'reset' : mode !== 'forgot';
  return <main id="main" className="shell welcome">
    <div className="welcome__story">
      <p className="eyebrow"><span/> FROM OUR TEST KITCHEN</p>
      <h1>Good pizza,<br/><em>your way.</em></h1>
      <p className="welcome__intro">Pick your crust, layer your favourites and follow every order from the kitchen to delivery.</p>
      <WelcomeArt/>
    </div>
    <section className="panel auth" aria-labelledby="auth-title">
      <div className="eyebrow"><Icon name="slice" size={17}/> YOUR PIZZACRAFT ACCOUNT</div>
      <h2 id="auth-title">{title}</h2>
      <p className="muted">{description}</p>
      {!link && mode === 'signin' && <fieldset className="account-type"><legend>Account type</legend><div className="account-type__choices">
        {[['user', 'Customer'], ['admin', 'Kitchen admin']].map(([value, label]) => <label key={value}><input type="radio" name="role" value={value} checked={role === value} disabled={busy} onChange={() => { setRole(value); setPassword(''); setNotice(null); }}/><span>{label}</span></label>)}
      </div></fieldset>}
      <form className="auth-form" onSubmit={submit}>
        {!link && <label className="field">Email address<input type="email" placeholder="you@example.com" value={email} onChange={(event) => setEmail(event.target.value)} required autoComplete="email" disabled={busy}/></label>}
        {needsPassword && <label className="field">Password<span className="password-field"><input type={show ? 'text' : 'password'} value={password} onChange={(event) => setPassword(event.target.value)} placeholder={mode === 'register' || link ? 'At least 12 characters' : 'Enter password'} minLength={mode === 'register' || link ? 12 : undefined} required autoComplete={mode === 'signin' && !link ? 'current-password' : 'new-password'} disabled={busy}/><button type="button" className="button button--text password-field__toggle" aria-label={show ? 'Hide password' : 'Show password'} onClick={() => setShow(!show)} disabled={busy}>{show ? 'Hide' : 'Show'}</button></span></label>}
        <Notice notice={notice}/>
        <button className="button button--primary button--wide" type="submit" disabled={busy}>{busy ? 'Please wait…' : button}<Icon name="arrow"/></button>
      </form>
      {!link && mode === 'signin' && role === 'user' && <div className="auth-links"><button type="button" className="button button--text" disabled={busy} onClick={() => changeMode('register')}>Create an account</button><button type="button" className="button button--text" disabled={busy} onClick={() => changeMode('forgot')}>Forgot password?</button></div>}
      {(link || mode !== 'signin') && <div className="auth-links"><button type="button" className="button button--text" disabled={busy} onClick={() => changeMode('signin')}>Back to sign in</button></div>}
      <p className="auth__fineprint">Portfolio demo. Checkout runs in test mode. No real payments.</p>
    </section>
  </main>;
}

function PageHero({ admin }) {
  return <div className={'page-hero' + (admin ? ' page-hero--admin' : '')}>
    <div>
      <p className="eyebrow"><span/> {admin ? 'STAFF DASHBOARD' : 'THE PIZZACRAFT MENU'}</p>
      <h1>{admin ? <>Kitchen <em>control.</em></> : <>Build your <em>perfect pizza.</em></>}</h1>
      <p>{admin ? 'Keep inventory up to date and move confirmed orders through the kitchen.' : 'Start with a house favourite or make every ingredient your own.'}</p>
    </div>
    {!admin && <img src={pizzaArt} width="640" height="620" alt=""/>}
  </div>;
}

function SectionTitle({ number, title, description, id }) {
  return <div className="section-title">
    {number && <span className="section-title__number" aria-hidden="true">{number}</span>}
    <div><h2 id={id}>{title}</h2>{description && <p className="muted">{description}</p>}</div>
  </div>;
}

function Empty({ icon = 'box', title, text }) {
  return <div className="empty"><span className="empty__icon"><Icon name={icon} size={22}/></span><div><b>{title}</b><p className="muted">{text}</p></div></div>;
}

function Orders({ orders, admin, loaded, busy, changeStatus }) {
  const [filter, setFilter] = useState('all');
  const visible = filter === 'all' ? orders : orders.filter((order) => order.status === filter);
  return <section className="panel orders" aria-labelledby="orders-title">
    <div className="panel__header">
      <SectionTitle id="orders-title" title={admin ? 'Order queue' : 'Your orders'} description={admin ? 'Only confirmed orders appear here.' : 'Follow confirmed orders as the kitchen updates their status.'}/>
      {admin && !!orders.length && <label className="field field--compact">Filter status<select value={filter} onChange={(event) => setFilter(event.target.value)}><option value="all">All statuses</option>{statuses.map((status) => <option key={status}>{status}</option>)}</select></label>}
    </div>
    {!visible.length && <Empty icon={loaded ? 'box' : 'clock'} title={loaded ? (orders.length ? 'No orders in this status' : 'No confirmed orders yet') : 'Waiting for orders'} text={loaded ? (orders.length ? 'Choose another status to see more orders.' : 'Confirmed orders will show up here.') : 'Order data will appear when the kitchen is connected.'}/>}
    {!!visible.length && <ul className="record-list">{visible.map((order) => {
      const index = statuses.indexOf(order.status);
      const next = index >= 0 ? statuses[index + 1] : null;
      return <li className="order-card" key={order._id}>
        <div className="order-card__head"><b>Order #{String(order._id).slice(-6).toUpperCase()}</b><span className={'status-tag status-tag--' + index}>{order.status}</span></div>
        <p className="muted">{order.items.join(' · ')}</p>
        {!admin && <ol className="order-track" aria-label="Delivery progress">{statuses.map((stage, stageIndex) => <li key={stage} aria-current={stageIndex === index ? 'step' : undefined} data-complete={stageIndex <= index}><span>{stageIndex < index ? <Icon name="check" size={12}/> : String(stageIndex + 1)}</span>{stage}</li>)}</ol>}
        {admin && next && <button type="button" className="button button--subtle button--small" disabled={busy} onClick={() => changeStatus(order._id, next)}>Move to {next.toLowerCase()}<Icon name="arrow" size={16}/></button>}
      </li>;
    })}</ul>}
  </section>;
}

function StockItem({ item, busy, saveStock }) {
  const low = item.quantity < item.threshold;
  return <li><form className="stock-item" onSubmit={(event) => {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    saveStock(item, Number(values.get('quantity')), Number(values.get('threshold')));
  }}>
    <div className="stock-item__title"><b>{item.name}</b><span className={'status-tag status-tag--' + (low ? 'low' : 'ok')}>{low ? 'Low stock' : 'In stock'}</span></div>
    <label className="field">Stock<input name="quantity" type="number" min="0" step="1" defaultValue={item.quantity} required /></label>
    <label className="field">Alert threshold<input name="threshold" type="number" min="0" step="1" defaultValue={item.threshold} required /></label>
    <button className="button button--subtle button--small" type="submit" disabled={busy}>Update</button>
  </form></li>;
}

function Admin({ data, loaded, busy, saveStock, changeStatus }) {
  const low = data.stock.filter((item) => item.quantity < item.threshold).length;
  const metrics = [[data.stock.length, 'Inventory ingredients'], [low, 'Low-stock items'], [data.orders.length, 'Confirmed orders']];
  return <>
    <dl className="metrics">{metrics.map(([value, label]) => <div key={label}><dt>{label}</dt><dd>{loaded ? value : '–'}</dd></div>)}</dl>
    <div className="admin-grid">
      <section className="panel" aria-labelledby="stock-title">
        <SectionTitle id="stock-title" title="Inventory" description="Set counts and the threshold that triggers an alert."/>
        {!data.stock.length && <Empty title={loaded ? 'No ingredients found' : 'Waiting for inventory'} text={loaded ? 'Ingredients will appear here when available.' : 'Inventory data will appear when the kitchen is connected.'}/>}
        {!!data.stock.length && <ul className="record-list">{data.stock.map((item) => <StockItem key={item._id + ':' + item.quantity + ':' + item.threshold} item={item} busy={busy} saveStock={saveStock}/>)}</ul>}
      </section>
      <Orders orders={data.orders} admin loaded={loaded} busy={busy} changeStatus={changeStatus}/>
    </div>
  </>;
}

function Builder({ orders, loaded, busy, checkout }) {
  const [pizza, setPizza] = useState(freshPizza);
  const [preset, setPreset] = useState('');
  const [review, setReview] = useState(false);
  const summaryHeading = useRef(null);
  const { amount } = quote(pizza);

  function choose(value, presetName = '') {
    setPizza(value);
    setPreset(presetName);
    setReview(false);
  }

  function reviewOrder() {
    setReview(true);
    window.requestAnimationFrame(() => { summaryHeading.current?.focus({ preventScroll: true }); summaryHeading.current?.scrollIntoView({ block: 'nearest' }); });
  }

  return <>
    <div className="builder-grid">
      <div className="builder-main">
        <section className="panel" aria-labelledby="menu-title">
          <SectionTitle number="01" id="menu-title" title="House favourites" description="Choose a recipe, then make it yours."/>
          <div className="menu-cards">{menu.map(({ name, note, theme, ...recipe }) => <button type="button" className={'menu-card menu-card--' + theme} key={name} onClick={() => choose(recipe, name)} aria-pressed={preset === name}>
            <span className="menu-card__art"><Icon name={theme === 'pesto' ? 'leaf' : 'slice'} size={23}/></span>
            <span className="menu-card__name">{name}</span><span className="menu-card__note">{note}</span>
          </button>)}</div>
        </section>
        <section className="panel" aria-labelledby="customize-title">
          <SectionTitle number="02" id="customize-title" title="Make it yours" description="Build from the crust up."/>
          <div className="select-grid">{[['base', 'Crust'], ['sauce', 'Sauce'], ['cheese', 'Cheese']].map(([key, label]) => <label key={key} className="field">{label}<select value={pizza[key]} onChange={(event) => choose({ ...pizza, [key]: event.target.value })}>{catalog[key].map((option) => <option key={option}>{option}</option>)}</select></label>)}</div>
          <fieldset className="toppings"><legend>Vegetable toppings <small>+{money(2500)} each</small></legend>
            <div className="toppings__chips">{catalog.vegetable.map((vegetable) => <label key={vegetable}><input type="checkbox" checked={pizza.vegetable.includes(vegetable)} onChange={(event) => choose({ ...pizza, vegetable: event.target.checked ? [...pizza.vegetable, vegetable] : pizza.vegetable.filter((item) => item !== vegetable) })}/><span>{vegetable}</span></label>)}</div>
          </fieldset>
        </section>
      </div>
      <aside className="panel summary" aria-labelledby="summary-title">
        <p className="eyebrow"><Icon name="box" size={18}/> YOUR BOX</p>
        <h2 id="summary-title" ref={summaryHeading} tabIndex="-1">{review ? 'Review your order' : 'Order summary'}</h2>
        <p className="muted">{preset || 'Your custom pizza'}</p>
        <dl className="summary__details">
          <div><dt>Crust</dt><dd>{pizza.base}</dd></div>
          <div><dt>Sauce</dt><dd>{pizza.sauce}</dd></div>
          <div><dt>Cheese</dt><dd>{pizza.cheese}</dd></div>
          <div><dt>Toppings</dt><dd>{pizza.vegetable.length ? pizza.vegetable.join(', ') : 'None selected'}</dd></div>
        </dl>
        <div className="summary__total" aria-live="polite"><span>Estimated total</span><strong>{money(amount)}</strong></div>
        {review ? <button type="button" className="button button--primary button--wide" disabled={busy} onClick={() => checkout(pizza, () => setReview(false))}>{busy ? 'Opening checkout…' : 'Pay in test mode'}<Icon name="arrow"/></button>
          : <button type="button" className="button button--primary button--wide" onClick={reviewOrder}>Review order<Icon name="arrow"/></button>}
        <small className="summary__note">Razorpay test checkout. No real charge.</small>
      </aside>
    </div>
    <Orders orders={orders} loaded={loaded}/>
  </>;
}

function Dashboard({ session, signOut }) {
  const [data, setData] = useState({ stock: [], orders: [] });
  const [loaded, setLoaded] = useState(false);
  const [notice, setNotice] = useState(null);
  const [syncError, setSyncError] = useState(false);
  const [busy, setBusy] = useState(false);
  const active = useRef(true);
  const refreshIndex = useRef(0);
  const statusRef = useRef(null);
  const admin = session.role === 'admin';

  const api = (path, options) => request(path, { ...options, token: session.token });

  async function refresh(signal) {
    const index = ++refreshIndex.current;
    try {
      const [orders, stock] = await Promise.all([api(admin ? 'admin/orders' : 'orders', { signal }), admin ? api('admin/stock', { signal }) : Promise.resolve([])]);
      if (active.current && !signal?.aborted && index === refreshIndex.current) { setData({ orders, stock }); setLoaded(true); setSyncError(false); }
    } catch (error) {
      if (!active.current || signal?.aborted || index !== refreshIndex.current) return;
      if (error.status === 401) return signOut({ kind: 'error', text: error.message });
      setSyncError(true);
    }
  }

  useEffect(() => {
    active.current = true;
    const controller = new AbortController();
    refresh(controller.signal);
    const interval = setInterval(() => refresh(controller.signal), 5000);
    return () => { active.current = false; controller.abort(); clearInterval(interval); };
  }, [session.token]);

  async function run(action, { allowBusy = false } = {}) {
    if (!active.current || (busy && !allowBusy)) return;
    setNotice(null);
    setBusy(true);
    try {
      await action();
    } catch (error) {
      if (!active.current) return;
      if (error.status === 401) return signOut({ kind: 'error', text: error.message });
      setNotice({ kind: 'error', text: error.message });
      window.requestAnimationFrame(() => { statusRef.current?.focus(); });
    } finally {
      if (active.current) setBusy(false);
    }
  }

  function checkout(pizza, onPaid) {
    run(async () => {
      const gateway = await api('checkout', { method: 'POST', body: pizza });
      if (!window.Razorpay) await new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = 'https://checkout.razorpay.com/v1/checkout.js';
        script.onload = resolve;
        script.onerror = () => { script.remove(); reject(new Error('Could not load Razorpay test checkout. Try again.')); };
        document.head.append(script);
      });
      if (!active.current) return;
      new window.Razorpay({
        key: gateway.key, order_id: gateway.id, amount: gateway.amount, currency: 'INR', name: 'PizzaCraft',
        handler: (result) => run(async () => {
          await api('confirm', { method: 'POST', body: result });
          if (!active.current) return;
          onPaid();
          setNotice({ kind: 'success', text: 'Test order confirmed. Follow it in Your orders.' });
          await refresh();
        }, { allowBusy: true }),
      }).open();
    });
  }

  return <main id="main" className="shell dashboard">
    <PageHero admin={admin}/>
    <div className="dashboard-notice" ref={statusRef} tabIndex="-1"><Notice notice={notice}/></div>
    {syncError && <p className="notice notice--info" role="status">Couldn’t refresh kitchen data. Retrying automatically.</p>}
    {admin ? <Admin data={data} loaded={loaded} busy={busy}
      saveStock={(item, quantity, threshold) => run(async () => { await api('admin/stock/' + item._id, { method: 'PATCH', body: { quantity, threshold } }); setNotice({ kind: 'success', text: item.name + ' inventory updated.' }); await refresh(); })}
      changeStatus={(id, status) => run(async () => { await api('admin/orders/' + id, { method: 'PATCH', body: { status } }); setNotice({ kind: 'success', text: 'Order moved to ' + status.toLowerCase() + '.' }); await refresh(); })}/>
      : <Builder orders={data.orders} loaded={loaded} busy={busy} checkout={checkout}/>}
  </main>;
}

function App() {
  const [session, setSession] = useState(null);
  const [notice, setNotice] = useState(null);
  const signOut = (message) => { setNotice(message?.kind ? message : null); setSession(null); };
  return <>
    <a className="skip-link" href="#main">Skip to content</a>
    <Header session={session} signOut={signOut}/>
    {session ? <Dashboard session={session} signOut={signOut}/> : <Auth onSession={setSession} initialNotice={notice}/>}
    <footer className="shell footer"><span>PizzaCraft · OIBSIP Level 3</span><span>Built as a test-mode ordering demo.</span></footer>
  </>;
}

createRoot(document.getElementById('root')).render(<App/>);
 main
