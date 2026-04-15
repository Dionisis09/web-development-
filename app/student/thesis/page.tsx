'use client';
import { useEffect, useState } from 'react';

export default function ThesisJson() {
  const [data, setData] = useState<any | null>(null);

  useEffect(() => {
    (async () => {
      const r = await fetch('/api/student/thesis');
      const j = await r.json();
      setData(j);
    })();
  }, []);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Η διπλωματική μου (raw)</h1>
      <div className="card">
        <pre className="text-xs bg-gray-50 p-3 rounded overflow-auto max-h-[70vh]">{JSON.stringify(data, null, 2)}</pre>
      </div>
    </div>
  );
}
