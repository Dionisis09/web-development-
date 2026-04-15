'use client';
import { useEffect, useState } from 'react';
export default function InvitationsPage() {
  const [items, setItems] = useState<any[]>([]);
  const load = async () => { const r = await fetch('/api/committee/invitations'); const j = await r.json(); setItems(j.items || []); };
  useEffect(()=>{ load(); }, []);
  const act = async (id: string, action: 'accept'|'decline') => {
    await fetch('/api/committee/invitations', { method: 'PATCH', headers: {'Content-Type':'application/json'}, body: JSON.stringify({ id, action }) });
    load();
  };
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Προσκλήσεις τριμελούς</h1>
      <div className="space-y-2">
        {items.length===0 ? <p>Καμία πρόσκληση.</p> : items.map((x:any)=>(
          <div key={x.id} className="card py-3 flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
            <div><div className="font-semibold">Thesis: {x.thesisId}</div><div className="text-sm">Status: {x.status}</div></div>
            <div className="flex gap-2">
              <button onClick={()=>act(x.id,'accept')} className="px-3 py-2 rounded bg-emerald-600 text-white">Αποδοχή</button>
              <button onClick={()=>act(x.id,'decline')} className="px-3 py-2 rounded bg-red-600 text-white">Απόρριψη</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
