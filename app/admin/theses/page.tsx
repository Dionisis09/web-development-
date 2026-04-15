'use client';
import { useEffect, useState } from 'react';
export default function AdminTheses() {
  const [items, setItems] = useState<any[]>([]);
  const [status, setStatus] = useState('ALL');
  const [editStatus, setEditStatus] = useState<Record<string, string>>({});
  const [minutes, setMinutes] = useState<Record<string, string>>({});

  const load = async () => {
    const r = await fetch(`/api/admin/theses${status === 'ALL' ? '' : `?status=${status}`}`);
    const j = await r.json();
    setItems(j.items || []);
  };

  useEffect(() => {
    load();
  }, [status]);

  const save = async (id: string) => {
    const s = editStatus[id];
    const m = minutes[id];
    if (!s) return;

    await fetch('/api/admin/theses', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ thesisId: id, status: s, minutes: m }),
    });

    await load();
  };

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Προβολή ΔΕ</h1>

      <div className="card max-w-max flex items-center gap-2">
        <span>Κατάσταση:</span>
        <select
          className="border rounded px-2 py-1"
          aria-label="Κατάσταση"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="ALL">Όλες</option>
          <option value="ACTIVE">ACTIVE</option>
          <option value="UNDER_EXAM">UNDER_EXAM</option>
          <option value="COMPLETED">COMPLETED</option>
        </select>
      </div>

      <div className="space-y-3">
        {items.map((t: any) => (
          <div key={t.id} className="card py-3">
            <div className="font-semibold">{t.topic?.title}</div>
            <div className="text-sm">
              Φοιτητής: {t.student?.firstName} {t.student?.lastName} — ΑΜ {t.student?.am}
            </div>
            <div className="text-sm">
              Επιβλέπων: {t.supervisor?.firstName} {t.supervisor?.lastName}
            </div>
            <div className="text-sm">Κατάσταση: {t.status}</div>

            <div className="mt-2 flex flex-col md:flex-row gap-2 items-start md:items-end">
              <select
                className="border rounded px-2 py-1"
                aria-label="Ενημέρωση κατάστασης ΔΕ"
                title="Ενημέρωση κατάστασης ΔΕ"
                value={editStatus[t.id] || ''}
                onChange={(e) =>
                  setEditStatus({
                    ...editStatus,
                    [t.id]: e.target.value,
                  })
                }
              >
                <option value="">— Ενημέρωση —</option>
                <option value="ACTIVE">ACTIVE</option>
                <option value="UNDER_EXAM">UNDER_EXAM</option>
                <option value="COMPLETED">COMPLETED</option>
                <option value="CANCELED">CANCELED</option>
              </select>

              <input
                className="border rounded px-2 py-1 flex-1"
                placeholder="ΑΠ ΓΣ (προαιρετικό)"
                value={minutes[t.id] || ''}
                onChange={(e) =>
                  setMinutes({
                    ...minutes,
                    [t.id]: e.target.value,
                  })
                }
              />

              <button
                className="px-3 py-1 bg-gray-800 text-white rounded"
                onClick={() => save(t.id)}
              >
                Αποθήκευση
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}