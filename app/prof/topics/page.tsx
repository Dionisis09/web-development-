'use client';
import { useEffect, useState } from 'react';
type Topic = { id: string; title: string; summary: string; status: 'AVAILABLE'|'HIDDEN'; descriptionUrl?: string };
export default function TopicsPage() {
  const [data, setData] = useState<Topic[] | null>(null);
  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [file, setFile] = useState<File | null>(null);

  const load = async () => { const r = await fetch('/api/prof/topics');
  const j = await r.json(); setData(j.items); };
  useEffect(() => { load(); }, []);
  const createTopic = async () => { const r = await fetch('/api/prof/topics', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ title, summary }) }); if (r.ok) { setTitle(''); setSummary(''); load(); } };
  const toggle = async (id: string) => { const r = await fetch('/api/prof/topics/' + id, { method: 'PATCH', headers: {'Content-Type':'application/json'}, body: JSON.stringify({ toggle: true }) }); if (r.ok) load(); };
  const upload = async (topicId: string) => { if (!file) return; const fd = new FormData(); fd.append('file', file); fd.append('topicId', topicId); await fetch('/api/upload/topic-description', { method: 'POST', body: fd }); setFile(null); load(); };
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Τα θέματα μου</h1>
      <div className="card space-y-2">
        <input className="border px-2 py-1 rounded w-full" placeholder="Τίτλος" value={title} onChange={e=>setTitle(e.target.value)} />
        <textarea className="border px-2 py-1 rounded w-full" placeholder="Σύνοψη" value={summary} onChange={e=>setSummary(e.target.value)} />
        <button onClick={createTopic} className="px-3 py-2 rounded bg-emerald-600 text-white">Δημιουργία</button>
      </div>
      <div className="space-y-2">
        {!data ? <p>Φόρτωση...</p> : data.length===0 ? <p>Κανένα θέμα.</p> : data.map(t=>(
          <div key={t.id} className="card flex flex-col gap-2">
            <div className="flex justify-between">
              <div>
                <div className="font-semibold">{t.title}</div>
                <div className="text-sm text-gray-600">{t.summary}</div>
                <div className="text-xs mt-1">Status: {t.status}</div>
                {t.descriptionUrl && <a className="link text-sm" href={t.descriptionUrl} target="_blank">PDF περιγραφής</a>}
              </div>
              <button onClick={()=>toggle(t.id)} className="px-3 py-2 h-10 rounded bg-gray-800 text-white">
                {t.status === 'AVAILABLE' ? 'Απόκρυψη' : 'Διαθέσιμο'}
              </button>
            </div>
            <div className="flex items-center gap-2">
              <input type="file" accept="application/pdf" title="Επιλέξτε αρχείο PDF" onChange={e=>setFile(e.target.files?.[0] || null)} />
              <button onClick={()=>upload(t.id)} className="px-3 py-2 rounded bg-blue-600 text-white">Upload PDF</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
