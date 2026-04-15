export default function Home() {
  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight">Καλώς ήρθες</h1>
        <p className="text-gray-600">Συνδέσου για να συνεχίσεις.</p>
      </header>
      <div className="card max-w-xl">
        <a href="/auth/login" className="btn inline-flex">Σύνδεση</a>
      </div>
    </div>
  );
}
