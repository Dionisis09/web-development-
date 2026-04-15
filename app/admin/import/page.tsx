'use client';
import { useCallback, useMemo, useState } from 'react';

type Report = {
  students?: { inserted: number; updated: number; errors: any[]; warnings: string[] };
  professors?: { inserted: number; updated: number; errors: any[]; warnings: string[] };
  updated?: number;
  notFound?: string[];
};

const API = {
  people: '/api/admin/import/people',
  academic: '/api/admin/import/academic-status',
};

function DropArea({ label, onFile }: { label: string; onFile: (data: any) => void; }) {
  const [drag, setDrag] = useState(false);
  const parseAndSend = async (file: File) => {
    const text = await file.text();
    try { onFile(JSON.parse(text)); } catch { alert('Invalid JSON'); }
  };
  const handleDrop = async (e: React.DragEvent) => { e.preventDefault(); e.stopPropagation(); setDrag(false); const file = e.dataTransfer.files?.[0]; if (file) await parseAndSend(file); };
  const handlePick = () => { const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'application/json'; inp.onchange = async () => { const f = inp.files?.[0]; if (f) await parseAndSend(f); }; inp.click(); };
  return (
    <div onDragOver={(e)=>{e.preventDefault();setDrag(true);}} onDragLeave={()=>setDrag(false)} onDrop={handleDrop} onClick={handlePick}
      className={`rounded-lg border-2 ${drag ? 'border-blue-500' : 'border-dashed border-gray-400'} p-6 text-center cursor-pointer bg-white`}>
      <p className="font-medium">{label}</p>
      <p className="text-sm text-gray-500 mt-1">Drag &amp; drop ή click για επιλογή .json</p>
    </div>
  );
}

export default function ImportPage() {
  const [people, setPeople] = useState<any | null>(null);
  const [status, setStatus] = useState<any | null>(null);
  const [preview, setPreview] = useState<Report | null>(null);
  const [importReport, setImportReport] = useState<any | null>(null);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const counts = useMemo(() => ({
      students: people?.students?.length ?? 0,
      professors: people?.professors?.length ?? 0,
      academic: status?.academic_status?.length ?? 0,
    }), [people, status]);

  const previewTotals = useMemo(() => {
    if (!preview) return null;
    const studentsInserted = preview.students?.inserted ?? 0;
    const studentsUpdated = preview.students?.updated ?? 0;
    const studentsErrors = preview.students?.errors?.length ?? 0;
    const studentsWarnings = preview.students?.warnings?.length ?? 0;
    const professorsInserted = preview.professors?.inserted ?? 0;
    const professorsUpdated = preview.professors?.updated ?? 0;
    const professorsErrors = preview.professors?.errors?.length ?? 0;
    const professorsWarnings = preview.professors?.warnings?.length ?? 0;

    return {
      inserted: studentsInserted + professorsInserted,
      updated: studentsUpdated + professorsUpdated,
      errors: studentsErrors + professorsErrors,
      warnings: studentsWarnings + professorsWarnings,
    };
  }, [preview]);

  const doPreview = useCallback(async () => {
    if (!people) { alert('Πρόσθεσε το People JSON.'); return; }
    setBusy(true); setToast(null);
    try {
      const r = await fetch(`${API.people}?dryRun=1`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(people) });
      const json = await r.json();
      if (!r.ok) throw new Error(json?.error || 'Preview failed');
      setPreview(json.report); setToast('Έγινε το preview.');
    } catch (e: any) { setToast(e.message || 'Αποτυχία preview'); }
    finally { setBusy(false); }
  }, [people]);

  const doImport = useCallback(async () => {
    if (!people) { alert('Πρόσθεσε το People JSON.'); return; }
    setBusy(true); setToast(null);
    try {
      const r1 = await fetch(API.people, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(people) });
      const j1 = await r1.json(); if (!r1.ok) throw new Error(j1?.error || 'People import failed');
      let j2: any = null;
      if (status?.academic_status?.length) {
        const r2 = await fetch('/api/admin/import/academic-status', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(status) });
        j2 = await r2.json(); if (!r2.ok) throw new Error(j2?.error || 'Academic import failed');
      }
      setImportReport({ people: j1, academic: j2 }); setToast('Το import ολοκληρώθηκε.');
    } catch (e: any) { setToast(e.message || 'Αποτυχία import'); }
    finally { setBusy(false); }
  }, [people, status]);

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-semibold tracking-tight">Εισαγωγή Δεδομένων – Γραμματεία</h1>
        <form action="/api/auth/logout" method="GET">
          <button className="btn" type="submit">Αποσύνδεση</button>
        </form>
      </div>
      <div className="grid md:grid-cols-2 gap-6">
        <DropArea label="1) People JSON (students + professors)" onFile={setPeople} />
        <DropArea label="2) Academic Status JSON (ects + remaining_courses)" onFile={setStatus} />
      </div>
      <div className="card text-sm">
        <p><b>Μετρητές</b>: Students <b>{counts.students}</b>, Professors <b>{counts.professors}</b>, Academic rows <b>{counts.academic}</b></p>
      </div>
      <div className="flex gap-3">
        <button onClick={doPreview} disabled={!people || busy} className="px-4 py-2 rounded-md bg-blue-600 text-white disabled:opacity-50">Preview (dry run)</button>
        <button onClick={doImport} disabled={!people || busy} className="px-4 py-2 rounded-md bg-emerald-600 text-white disabled:opacity-50">Import</button>
      </div>
      {toast && (<div className="card text-sm text-gray-700 bg-yellow-50 border-yellow-200">{toast}</div>)}
      {preview && (
        <section className="space-y-4 card">
          <h2 className="text-xl font-medium">Preview Report</h2>
          {previewTotals && (
            <div className="grid sm:grid-cols-4 gap-3 text-sm">
              <div className="card p-3"><b>Inserted</b><div>{previewTotals.inserted}</div></div>
              <div className="card p-3"><b>Updated</b><div>{previewTotals.updated}</div></div>
              <div className="card p-3"><b>Warnings</b><div>{previewTotals.warnings}</div></div>
              <div className="card p-3"><b>Errors</b><div>{previewTotals.errors}</div></div>
            </div>
          )}
          <pre className="text-xs bg-gray-50 p-3 rounded overflow-auto max-h-80">{JSON.stringify(preview, null, 2)}</pre>
        </section>
      )}
      {importReport && (<section className="space-y-3 card"><h2 className="text-xl font-medium">Import Result</h2>
        <pre className="text-xs bg-gray-50 p-2 rounded overflow-auto max-h-72">{JSON.stringify(importReport, null, 2)}</pre>
      </section>)}
    </div>
  );
}

