'use client';
import { useState } from 'react';
export default function Login() {
  const [email, setEmail] = useState('sec@uni.local');
  const [password, setPassword] = useState('password');
  const [error, setError] = useState<string | null>(null);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const r = await fetch('/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password }) });
    const j = await r.json().catch(()=>({}));
    if (!r.ok) { setError(j?.error || 'Αποτυχία σύνδεσης'); return; }
    window.location.href = j.redirect || '/';
  };
  return (
    <div className="max-w-sm mx-auto card space-y-4">
      <h1 className="text-2xl font-semibold">Σύνδεση</h1>
      <form onSubmit={submit} className="space-y-3">
        <input value={email} onChange={e=>setEmail(e.target.value)} placeholder="Email" className="border rounded px-3 py-2 w-full" />
        <input value={password} onChange={e=>setPassword(e.target.value)} type="password" placeholder="Κωδικός" className="border rounded px-3 py-2 w-full" />
        <button className="btn w-full" type="submit">Login</button>
      </form>
      {error && <p className="text-red-600 text-sm">{error}</p>}
      <div className="text-xs text-gray-600 leading-relaxed">student: s1@uni.local · professor: prof1@uni.local · secretariat: sec@uni.local (password: <b>password</b>)</div>
    </div>
  );
}
