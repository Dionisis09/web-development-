export default function StudentHome() {
  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight">Πίνακας Φοιτητή</h1>
        <p className="text-sm text-gray-600">Πρόσβαση σε διπλωματική, προσκλήσεις, παρουσίαση και προφίλ.</p>
      </header>

      <div className="card space-y-3">
        <ul className="space-y-2">
          <li><a className="link" href="/student/thesis">Η διπλωματική μου (JSON)</a></li>
          <li><a className="link" href="/student/invitations">Διαχείριση τριμελούς</a></li>
          <li><a className="link" href="/student/presentation">Στοιχεία παρουσίασης</a></li>
          <li><a className="link" href="/student/upload">Ανέβασμα προσχεδίου (PDF)</a></li>
          <li><a className="link" href="/student/profile">Προφίλ</a></li>
        </ul>
      </div>

      <form action="/api/auth/logout" method="GET" className="card max-w-max">
        <button className="btn" type="submit">Αποσύνδεση</button>
      </form>
    </div>
  );
}
