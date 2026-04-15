'use client';
import { useEffect, useState } from 'react';
export default function AdminPresentations() {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const load = async () => {
    setLoading(true);
    const r = await fetch('/api/admin/presentations');
    const j = await r.json();
    setItems(j.items || []);
    setLoading(false);
  };
  useEffect(()=>{ load(); }, []);
  const save = async (id: string, patch: any) => {
    await fetch('/api/admin/presentations', { method: 'PATCH', headers: {'Content-Type':'application/json'}, body: JSON.stringify({ id, ...patch })});
    load();
  };
  if (loading) return <p className="text-sm text-gray-600">Φόρτωση...</p>;
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Παρουσιάσεις</h1>
      <div className="space-y-2">
        {items.length===0 ? <p>Καμία παρουσίαση.</p> : items.map((i:any)=>(
          <div key={i.id} className="card py-3 grid md:grid-cols-2 gap-2">
            <div>
              <div className="font-semibold">{i.thesis?.topic?.title}</div>
              <div className="text-sm">Φοιτητής: {i.thesis?.student?.firstName} {i.thesis?.student?.lastName}</div>
              <div className="text-sm">Επιβλέπων: {i.thesis?.supervisor?.firstName} {i.thesis?.supervisor?.lastName}</div>
            </div>
            <div className="flex flex-wrap gap-2">
              <input defaultValue={i.date?.slice(0,16)} type="datetime-local" className="border rounded px-2 py-1" aria-label="Ημερομηνία και ώρα παρουσίασης" onChange={e=>save(i.id,{ date: e.target.value })}/>
              <input defaultValue={i.room} className="border rounded px-2 py-1" placeholder="Αίθουσα" aria-label="Αίθουσα παρουσίασης" onBlur={e=>save(i.id,{ room: e.target.value })}/>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
