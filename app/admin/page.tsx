export default function AdminHome() {
  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight">Πίνακας Γραμματείας</h1>
        <p className="text-sm text-gray-600">Γρήγορη πρόσβαση στις βασικές ενέργειες διαχείρισης.</p>
      </header>

      <div className="card space-y-3">
        <ul className="space-y-2">
          <li><a className="link" href="/admin/import">Εισαγωγή δεδομένων</a></li>
          <li><a className="link" href="/admin/presentations">Παρουσιάσεις</a></li>
          <li><a className="link" href="/admin/theses">Προβολή ΔΕ</a></li>
        </ul>
      </div>

      <form action="/api/auth/logout" method="GET" className="card max-w-max">
        <button className="btn" type="submit">Αποσύνδεση</button>
      </form>
    </div>
  );
}
