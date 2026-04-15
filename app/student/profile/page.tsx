'use client';
import { useEffect, useState } from 'react';
export default function StudentProfile() {
  const [address, setAddress] = useState('');
  const [email, setEmail] = useState('');
  const [msg, setMsg] = useState('');

  useEffect(() => {
    (async () => {
      const r = await fetch('/api/student/profile');
      if (r.ok) {
        const j = await r.json();
        setAddress(j.address || '');
        setEmail(j.email || '');
      }
    })();
  }, []);

  const save = async () => {
    const r = await fetch('/api/student/profile', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ address, email }),
    });
    setMsg(r.ok ? ' ΟΚ' : ' Σφάλμα');
  };

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Προφίλ Φοιτητή</h1>

      <div className="card space-y-3 max-w-2xl">
        <label className="block text-sm">Διεύθυνση</label>
        <input
          className="border rounded px-2 py-1 w-full"
          placeholder="Διεύθυνση"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
        />

        <label className="block text-sm mt-2">Email</label>
        <input
          className="border rounded px-2 py-1 w-full"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <div className="pt-2">
          <button className="px-3 py-1 bg-green-600 text-white rounded" onClick={save}>
            Αποθήκευση
          </button>
        </div>

        {msg && <p className="text-sm">{msg}</p>}
      </div>
    </div>
  );
}