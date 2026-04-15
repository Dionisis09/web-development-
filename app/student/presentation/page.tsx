'use client';
import { useEffect, useState } from 'react';
export default function PresentationForm() {
  const [date, setDate] = useState('');
  const [room, setRoom] = useState('A2');
  const [title, setTitle] = useState('Παρουσίαση Διπλωματικής');
  const [ok, setOk] = useState<string | null>(null);
  const load = async () => {
    const r = await fetch('/api/student/thesis');
    const j = await r.json();
    if (j.thesis?.presentation) { setDate(j.thesis.presentation.date.slice(0,16)); setRoom(j.thesis.presentation.room); setTitle(j.thesis.presentation.title || ''); }
  };
  useEffect(()=>{ load(); }, []);
  const save = async () => { const r = await fetch('/api/student/presentation', { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify({ date, room, title }) }); setOk(r.ok ? 'Αποθηκεύτηκε.' : 'Σφάλμα.'); };
  return (
    <div className="space-y-4 max-w-3xl">
      <h1 className="text-2xl font-semibold">Στοιχεία παρουσίασης</h1>
      <div className="card space-y-4">
        <div className="flex flex-col md:flex-row gap-2 md:items-center">
          <label htmlFor="date" className="sr-only">Ημερομηνία και ώρα</label>
          <input id="date" type="datetime-local" className="border rounded px-2 py-1" placeholder="Ημερομηνία και ώρα" value={date} onChange={e=>setDate(e.target.value)} />
          <label htmlFor="room" className="sr-only">Αίθουσα</label>
          <input id="room" className="border rounded px-2 py-1" value={room} onChange={e=>setRoom(e.target.value)} placeholder="Αίθουσα" />
        </div>
        <label htmlFor="title" className="sr-only">Τίτλος ανακοίνωσης</label>
        <input id="title" className="border rounded px-2 py-1 w-full" value={title} onChange={e=>setTitle(e.target.value)} placeholder="Τίτλος ανακοίνωσης" />
        <div className="flex items-center gap-3">
          <button onClick={save} className="px-3 py-2 rounded bg-emerald-600 text-white">Αποθήκευση</button>
          {ok && <p className="text-sm">{ok}</p>}
        </div>
      </div>
    </div>
  );
}
