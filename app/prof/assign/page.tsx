'use client';
import { useEffect, useState } from 'react';
type Student = { id: string; am: string; firstName: string; lastName: string };
type Topic = { id: string; title: string; summary: string };
export default function ProfAssign() {
  const [q, setQ] = useState('');
  const [students, setStudents] = useState<Student[]>([]);
  const [topics, setTopics] = useState<Topic[]>([]);
  const [studentId, setStudentId] = useState('');
  const [topicId, setTopicId] = useState('');
  const [msg, setMsg] = useState('');
  const search = async ()=>{
    const r = await fetch(`/api/prof/assign?q=${encodeURIComponent(q)}`);
    const j = await r.json(); setStudents(j.students||[]); setTopics(j.topics||[]);
  };
  const assign = async ()=>{
    const r = await fetch('/api/prof/assign',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({studentId,topicId})});
    const j = await r.json().catch(()=>({}));
    setMsg(r.ok?' ΟΚ':` ${j.error||'Σφάλμα'}`);
  };
  return (<div className="space-y-6">
    <h1 className="text-2xl font-semibold">Αρχική Ανάθεση Θέματος</h1>
    <div className="card">
      <div className="flex gap-2"><input className="border rounded px-2 py-1 flex-1" value={q} onChange={e=>setQ(e.target.value)} placeholder="ΑΜ/Όνομα/Θέμα"/><button className="px-3 py-1 bg-blue-600 text-white rounded" onClick={search}>Αναζήτηση</button></div>
    </div>
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div className="card"><h2 className="font-semibold mb-2">Φοιτητές</h2>{students.map(s=>(<label key={s.id} className="block py-0.5"><input type="radio" name="s" onChange={()=>setStudentId(s.id)}/> {s.am} — {s.firstName} {s.lastName}</label>))||<div/>}</div>
      <div className="card"><h2 className="font-semibold mb-2">Θέματα</h2>{topics.map(t=>(<label key={t.id} className="block py-0.5"><input type="radio" name="t" onChange={()=>setTopicId(t.id)}/> {t.title} — <span className="text-sm text-gray-600">{t.summary}</span></label>))||<div/>}</div>
    </div>
    <div className="card max-w-max space-y-2">
      <button className="px-3 py-1 bg-green-600 text-white rounded" onClick={assign}>Ανάθεση</button>
      {msg && <p className="text-sm">{msg}</p>}
    </div>
  </div>);
}