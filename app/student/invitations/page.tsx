'use client';
import { useEffect, useState } from 'react';
export default function StudentInvitations() {
  const [list, setList] = useState<any[]>([]);
  const [codes, setCodes] = useState<string>('P002,P003');
  const [inv, setInv] = useState<any[]>([]);
  const [msg, setMsg] = useState<string | null>(null);
  const [hasThesis, setHasThesis] = useState<boolean>(true);
  const load = async () => { const r = await fetch('/api/committee/invitations'); const j = await r.json(); setInv(j.items || []); };
  useEffect(() => {
    load();
    (async () => {
      const r = await fetch('/api/profs/list');
      const j = await r.json();
      setList(j.items || []);
    })();
    (async () => {
      const r = await fetch('/api/student/thesis');
      const j = await r.json().catch(() => ({}));
      const thesisExists = !!j?.thesis;
      setHasThesis(thesisExists);
      if (!thesisExists) {
        setMsg('Δεν έχεις ακόμη διπλωματική. Ζήτησε πρώτα αρχική ανάθεση θέματος από καθηγητή.');
      }
    })();
  }, []);
  const send = async () => {
    const arr = codes.split(',').map((s) => s.trim()).filter(Boolean);
    setMsg(null);
    if (!hasThesis) {
      setMsg('Δεν έχεις ακόμη διπλωματική. Ζήτησε πρώτα αρχική ανάθεση θέματος από καθηγητή.');
      return;
    }
    if (!arr.length) {
      setMsg('Δώσε τουλάχιστον έναν κωδικό.');
      return;
    }

    const r = await fetch('/api/committee/invitations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ professorCodes: arr }),
    });
    const j = await r.json().catch(() => ({}));

    if (!r.ok) {
      setMsg(j?.error || 'Αποτυχία αποστολής προσκλήσεων.');
      return;
    }

    const created = Array.isArray(j?.created) ? j.created.length : 0;
    setMsg(created > 0 ? `Στάλθηκαν ${created} προσκλήσεις.` : 'Δεν βρέθηκαν αντίστοιχοι κωδικοί διδασκόντων.');
    load();
  };
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Διαχείριση τριμελούς</h1>
      <div className="card space-y-2">
        <div className="text-sm text-gray-600">Διαθέσιμοι διδάσκοντες:</div>
        <ul className="text-sm list-disc ml-5">{list.map((p:any)=>(<li key={p.code}>{p.code} — {p.firstName} {p.lastName}</li>))}</ul>
      </div>
      <div className="card">
        <div className="flex flex-col sm:flex-row gap-2 sm:items-center">
          <input className="border rounded px-2 py-1" value={codes} onChange={e=>setCodes(e.target.value)} placeholder="π.χ. P002,P003" />
          <button onClick={send} disabled={!hasThesis} className="px-3 py-2 rounded bg-blue-600 text-white disabled:opacity-50">Αποστολή προσκλήσεων</button>
        </div>
        {msg && <p className="text-sm mt-2">{msg}</p>}
      </div>
      <div className="space-y-2">
        <h2 className="font-semibold">Οι προσκλήσεις μου</h2>
        {inv.length===0 ? <p>Καμία.</p> : inv.map((x:any)=>(
          <div key={x.id} className="card py-3">
            {x.professor ? (<div className="text-sm">Προς: {x.professor.firstName} {x.professor.lastName} ({x.professor.code}) — <b>{x.status}</b></div>) : <div>{x.status}</div>}
          </div>
        ))}
      </div>
    </div>
  );
}
