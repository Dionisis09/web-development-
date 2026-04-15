export default function ProfHome() {
  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight">Πίνακας Διδάσκοντα</h1>
        <p className="text-sm text-gray-600">Ενέργειες για θέματα, προσκλήσεις, αναθέσεις και στατιστικά.</p>
      </header>

      <div className="card space-y-3">
        <ul className="space-y-2">
          <li><a className="link" href="/prof/topics">Τα θέματα μου</a></li>
          <li><a className="link" href="/prof/invitations">Προσκλήσεις τριμελούς</a></li>
          <li><a className="link" href="/prof/theses">Οι διπλωματικές μου</a></li>
          <li><a className="link" href="/prof/assign">Αρχική ανάθεση θέματος</a></li>
          <li><a className="link" href="/prof/stats">Στατιστικά</a></li>
          <li><a className="link" href="/api/prof/theses/export">Εξαγωγή CSV</a></li>
        </ul>
      </div>

      <form action="/api/auth/logout" method="GET" className="card max-w-max">
        <button className="btn" type="submit">Αποσύνδεση</button>
      </form>
    </div>
  );
}
