import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ArrowRight, ArrowUpRight, Eye, EyeOff, LockKeyhole, Mail, UserRound, Layers3, CheckCircle2, LogOut, ShieldCheck, LayoutDashboard } from 'lucide-react';
import './style.css';

async function api(path, body) {
  const response = await fetch('/api/' + path, {
    method: body === undefined ? 'GET' : 'POST',
    headers: { 'Content-Type': 'application/json' },
    ...(body === undefined ? {} : { body: JSON.stringify(body) })
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.message || 'Something went wrong.');
  return data;
}

function App() {
  const [mode, setMode] = useState('login');
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const signup = mode === 'signup';
  useEffect(() => { api('me').then(d => setUser(d.user)).catch(() => {}).finally(() => setChecking(false)); }, []);
  function switchMode(next) { setMode(next); setError(''); setPassword(''); setVisible(false); }
  async function submit(event) {
    event.preventDefault(); setError(''); setBusy(true);
    try { const data = await api(mode, { name, email, password }); setUser(data.user); setPassword(''); }
    catch (e) { setError(e.message === 'Failed to fetch' ? 'Cannot reach the server. Check that the backend is running.' : e.message); }
    finally { setBusy(false); }
  }
  async function logout() {
    setBusy(true); setError('');
    try { await api('logout', {}); setUser(null); switchMode('login'); }
    catch (e) { setError(e.message); } finally { setBusy(false); }
  }
  const brand = <div className="flex items-center gap-3 font-bold text-xl tracking-tight"><span className="grid h-10 w-10 place-items-center rounded-xl bg-teal-400 text-slate-950"><Layers3 size={23}/></span> forma<span className="text-teal-500">.</span></div>;
  if (checking) return <main className="grid min-h-screen place-items-center text-slate-500" role="status">Loading your workspace…</main>;
  if (user) return <main className="min-h-screen bg-slate-50"><header className="flex items-center justify-between border-b bg-white px-5 py-5 sm:px-12">{brand}<button disabled={busy} onClick={logout} className="flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-semibold hover:bg-slate-100"><LogOut size={16}/> Sign out</button></header><section className="mx-auto max-w-5xl p-6 sm:p-12"><div className="rounded-3xl bg-slate-900 p-8 text-white sm:p-12"><p className="mb-4 flex items-center gap-2 text-sm text-teal-300"><LayoutDashboard size={17}/> YOUR WORKSPACE</p><h1 className="text-3xl font-bold sm:text-5xl">Welcome, {user.name}.</h1><p className="mt-4 text-slate-300">Your account is ready. You are securely signed in.</p></div>{error && <p role="alert" className="mt-4 text-red-700">{error}</p>}<div className="mt-6 grid gap-5 sm:grid-cols-2"><article className="rounded-2xl border bg-white p-6"><UserRound className="mb-4 text-teal-700"/><h2 className="font-bold">Account details</h2><p className="mt-3 break-all text-slate-600">{user.email}</p></article><article className="rounded-2xl border bg-white p-6"><ShieldCheck className="mb-4 text-teal-700"/><h2 className="font-bold">Session status</h2><p className="mt-3 text-teal-700">Authenticated · Active</p></article></div></section></main>;
  return <main className="min-h-screen bg-[#f7f8fa] p-3 sm:p-6 lg:p-8"><div className="mx-auto grid min-h-[calc(100vh-64px)] max-w-[1440px] overflow-hidden rounded-[28px] border border-slate-200 bg-white lg:grid-cols-[0.95fr_1.05fr]">
    <aside className="hero relative isolate flex min-h-[230px] flex-col overflow-hidden bg-[#101c30] p-7 text-white sm:p-12 lg:min-h-full lg:p-14">
      {brand}<div className="orbit" aria-hidden="true"><div/><div/><div/></div>
      <div className="relative z-10 my-auto py-10 lg:py-20"><p className="mb-5 flex items-center gap-2 text-xs font-semibold uppercase tracking-[.22em] text-teal-300"><span className="h-2 w-2 rounded-full bg-teal-300"/> A better way to begin</p><h1 className="max-w-lg text-4xl font-semibold leading-[1.08] tracking-[-.045em] sm:text-5xl lg:text-6xl">Make space for <span className="text-teal-300">what matters.</span></h1><p className="mt-5 max-w-sm text-base leading-7 text-slate-300">A simple, secure place to start your next chapter. Everything begins with your account.</p><div className="mt-10 hidden max-w-sm rounded-2xl border border-white/15 bg-white/5 p-5 backdrop-blur-md lg:block"><div className="flex items-center justify-between"><span className="text-sm font-semibold">Your account, protected</span><ShieldCheck className="text-teal-300" size={21}/></div><div className="mt-4 flex items-center gap-2 text-xs text-slate-300"><CheckCircle2 size={15} className="text-teal-300"/> Secure authentication and private sessions</div></div></div><footer className="relative z-10 hidden items-center justify-between text-xs text-slate-400 lg:flex"><span>© {new Date().getFullYear()} Forma Studio</span><span>Designed for a fresh start <ArrowUpRight className="inline" size={13}/></span></footer>
    </aside>
    <section className="flex flex-col px-6 py-8 sm:px-14 lg:px-16"><div className="flex justify-end text-sm text-slate-500">{signup ? 'Already a member?' : 'New to Forma?'} <button disabled={busy} onClick={() => switchMode(signup ? 'login' : 'signup')} className="ml-2 font-semibold text-teal-800 hover:underline">{signup ? 'Sign in' : 'Create account'}</button></div>
      <div className="mx-auto my-auto w-full max-w-[410px] py-10"><div className="mb-7 inline-flex rounded-full bg-teal-50 px-3 py-1.5 text-xs font-semibold text-teal-800">{signup ? 'GET STARTED' : 'WELCOME BACK'}</div><h2 className="text-4xl font-bold tracking-tight text-slate-900">{signup ? 'Create your account' : 'Sign in to Forma'}</h2><p className="mt-3 text-sm leading-6 text-slate-500">{signup ? 'Enter your details to create your personal workspace.' : 'Enter your credentials to access your workspace.'}</p>
      <div className="mt-7 grid grid-cols-2 rounded-xl bg-slate-100 p-1" aria-label="Authentication mode">{['login','signup'].map(m => <button key={m} disabled={busy} aria-pressed={mode===m} onClick={() => switchMode(m)} className={'rounded-lg py-2.5 text-sm font-semibold transition '+(mode===m?'bg-white text-slate-900 shadow-sm':'text-slate-500 hover:text-slate-900')}>{m==='login'?'Sign in':'Sign up'}</button>)}</div>
      <form onSubmit={submit} className="mt-7 space-y-5">
      {signup && <Field label="Full name" icon={UserRound}><input required maxLength={80} autoComplete="name" placeholder="Alex Morgan" value={name} onChange={e=>setName(e.target.value)}/></Field>}
      <Field label="Email address" icon={Mail}><input type="email" required maxLength={254} autoComplete="email" placeholder="you@example.com" value={email} onChange={e=>setEmail(e.target.value)}/></Field>
      <Field label="Password" icon={LockKeyhole}><input required minLength={signup?8:undefined} maxLength={128} type={visible?'text':'password'} autoComplete={signup?'new-password':'current-password'} placeholder={signup?'At least 8 characters':'Enter your password'} value={password} onChange={e=>setPassword(e.target.value)}/><button type="button" aria-label={visible?'Hide password':'Show password'} onClick={()=>setVisible(!visible)} className="p-2 text-slate-500 hover:text-slate-900">{visible?<EyeOff size={19}/>:<Eye size={19}/>}</button></Field>
      {signup && <p className="text-xs text-slate-500">Use at least 8 characters. Avoid reusing an existing password.</p>}
      {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">{error}</p>}
      <button disabled={busy} className="flex w-full items-center justify-center gap-3 rounded-xl bg-[#116b61] px-5 py-4 font-semibold text-white transition hover:bg-[#0b5149] disabled:opacity-60">{busy?'Please wait…':signup?'Create account':'Sign in'} {!busy && <ArrowRight size={19}/>}</button>
      </form><p className="mt-7 flex items-center justify-center gap-2 text-xs text-slate-500"><LockKeyhole size={14}/> Your password is never stored in plain text.</p></div><footer className="text-center text-xs text-slate-400">Forma Studio · Authentication demo</footer></section></div></main>;
}
function Field({label, icon: Icon, children}) { return <label className="block"><span className="mb-2 block text-sm font-semibold text-slate-700">{label}</span><span className="field flex items-center gap-3 rounded-xl border border-slate-300 px-3"><Icon size={19} className="shrink-0 text-slate-400"/>{children}</span></label>; }
createRoot(document.getElementById('root')).render(<App/>);
