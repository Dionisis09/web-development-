'use client';
import { useEffect, useState } from 'react';
export default function ProfTheses() {
  const [items, setItems] = useState<any[]>([]);
  const [grade, setGrade] = useState<Record<string, string>>({});
  const load = async () => { const r = await fetch('/api/prof/theses'); const j = await r.json(); setItems(j.items || []); };
  useEffect(()=>{ load(); }, []);
  const setUnderExam = async (id: string) => { await fetch('/api/thesis/transition', { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify({ thesisId: id, action: 'to_under_exam' })}); load(); };
  const submitGrade = async (id: string) => {
    const val = parseFloat(grade[id] || '');
    if (!Number.isFinite(val) || val < 0 || val > 10) {
      alert('Ο βαθμός πρέπει να είναι από 0 έως 10.');
      return;
    }
    await fetch('/api/grades', { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify({ thesisId: id, value: val, comments: 'via UI' })});
    load();
  };
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Οι διπλωματικές μου</h1>
      {items.length===0 ? <p>Δεν υπάρχουν.</p> : items.map((t:any)=>(
        <div key={t.id} className="card py-3 space-y-2">
          <div className="font-semibold">{t.topic?.title}</div>
          <div className="text-sm">Σπουδαστής: {t.student?.firstName} {t.student?.lastName}</div>
          <div className="text-sm">Κατάσταση: {t.status}</div>
          {t.presentation && <div className="text-sm">Παρουσίαση: {new Date(t.presentation.date).toLocaleString()} · {t.presentation.room}</div>}
          <div className="flex flex-wrap gap-2 items-center">
            {t.status==='ACTIVE' && t.presentation && <button onClick={()=>setUnderExam(t.id)} className="px-3 py-2 rounded bg-indigo-600 text-white">Μετάβαση σε Υπό Εξέταση</button>}
            <input type="number" min="0" max="10" step="0.1" placeholder="βαθμός" value={grade[t.id]||''} onChange={e=>setGrade({...grade, [t.id]: e.target.value})} className="border rounded px-2 py-1 w-28"/>
            <button onClick={()=>submitGrade(t.id)} className="px-3 py-2 rounded bg-emerald-600 text-white">Καταχώριση βαθμού</button>
          </div>
        </div>
      ))}
    </div>
  );
}
