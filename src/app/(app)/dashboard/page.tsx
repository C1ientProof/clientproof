import Link from "next/link";

export default function DashboardPage() {
  return (
    <main className="app-page">
      <section className="app-panel">
        <p className="section-label">ClientProof demo workspace</p>
        <h1>Monthly client reports</h1>
        <p>
          Start a report from notes and service metrics, then turn it into a
          polished client-ready summary.
        </p>
        <Link className="button button-primary" href="/reports/new">
          New report
        </Link>
      </section>
    </main>
  );
}
