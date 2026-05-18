import Link from "next/link";

export default function NewReportPage() {
  return (
    <main className="app-page">
      <section className="app-panel">
        <p className="section-label">Report builder</p>
        <h1>Create a client value report</h1>
        <p>
          The full builder will collect client details, monthly notes, ticket
          metrics, risk reductions, and next actions.
        </p>
        <Link className="button button-secondary" href="/dashboard">
          Back to dashboard
        </Link>
      </section>
    </main>
  );
}
