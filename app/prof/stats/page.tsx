'use client';
import { useEffect, useState } from 'react';
export default function ProfStats(){
  const [stats,setStats]=useState<any>(null); useEffect(()=>{ (async()=>{ const r=await fetch('/api/prof/stats'); if(r.ok) setStats(await r.json()); })(); },[]);
  if(!stats) return <p className="text-sm text-gray-600">Φόρτωση…</p>;
  const total=Object.values(stats.counts||{}).reduce((s:number,n:any)=>s+(n as number),0);
  return (<div className="space-y-6"><h1 className="text-2xl font-semibold">Στατιστικά</h1>
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <div className="card"><div className="text-sm text-gray-500">Σύνολο</div><div className="text-3xl font-bold">{total}</div></div>
      <div className="card"><div className="text-sm text-gray-500">Μέσος βαθμός</div><div className="text-3xl font-bold">{stats.avgGrade?.toFixed?.(2) ?? '—'}</div></div>
      <div className="card"><div className="text-sm text-gray-500">Μ.Ο. ημέρες → παρουσίαση</div><div className="text-3xl font-bold">{stats.avgTimeToPresentationDays?Math.round(stats.avgTimeToPresentationDays):'—'}</div></div>
    </div>
  </div>);
}