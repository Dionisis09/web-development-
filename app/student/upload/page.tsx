'use client';
import { useState } from 'react';
export default function UploadDraft() {
  const [file, setFile] = useState<File | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const upload = async () => {
    if (!file) return;
    const fd = new FormData();
    fd.append('file', file);
    const r = await fetch('/api/upload/thesis-draft', { method: 'POST', body: fd });
    setMsg(r.ok ? 'Ανέβηκε!' : 'Σφάλμα.');
  };
  return (
    <div className="space-y-4 max-w-2xl">
      <h1 className="text-2xl font-semibold">Ανέβασμα προσχεδίου (PDF)</h1>
      <div className="card space-y-3">
        <label htmlFor="draft-upload" className="text-sm font-medium">Επιλογή αρχείου PDF</label>
        <input id="draft-upload" type="file" accept="application/pdf" onChange={e=>setFile(e.target.files?.[0] || null)} />
        <div className="flex items-center gap-3">
          <button onClick={upload} className="px-3 py-2 rounded bg-blue-600 text-white">Upload</button>
          {msg && <p className="text-sm">{msg}</p>}
        </div>
      </div>
    </div>
  );
}
