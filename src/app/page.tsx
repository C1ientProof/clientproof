import Link from "next/link";

export default function HomePage() {
  return (
    <main className="site-shell">
      <header className="site-header">
        <Link className="brand" href="/" aria-label="ClientProof home">
          <span className="brand-mark">CP</span>
          <span>ClientProof</span>
        </Link>
        <nav className="site-nav" aria-label="Primary navigation">
          <a href="#product">Product</a>
          <a href="#pricing">Pricing</a>
          <Link className="nav-action" href="/dashboard">
            Open demo
          </Link>
        </nav>
      </header>

      <section className="hero" id="product">
        <div className="hero-copy">
          <h1>Turn MSP work into client-ready value reports.</h1>
          <p>
            ClientProof turns rough tickets, notes, metrics, and security wins into
            polished monthly reports your clients can understand.
          </p>
          <div className="hero-actions">
            <Link className="button button-primary" href="/reports/new">
              Create first report
            </Link>
            <Link className="button button-secondary" href="/r/demo-clientproof-report">
              View sample report
            </Link>
          </div>
        </div>

        <div className="product-preview" aria-label="ClientProof product preview">
          <div className="preview-toolbar">
            <span>Acme Manufacturing</span>
            <strong>April value report</strong>
          </div>
          <div className="preview-grid">
            <div>
              <span className="metric-label">Tickets closed</span>
              <strong>142</strong>
            </div>
            <div>
              <span className="metric-label">Risks prevented</span>
              <strong>9</strong>
            </div>
            <div>
              <span className="metric-label">Client impact</span>
              <strong>18 hrs saved</strong>
            </div>
          </div>
          <article className="preview-document">
            <h2>Executive summary</h2>
            <p>
              Your team resolved recurring workstation failures, contained two
              phishing attempts, and completed the firewall refresh before renewal.
            </p>
            <h2>Recommended next action</h2>
            <p>
              Approve endpoint policy hardening for finance users before the June
              audit window.
            </p>
          </article>
        </div>
      </section>

      <section className="pricing-section" id="pricing">
        <div>
          <h2>Simple pricing for the first reporting workflow.</h2>
          <p>
            Start with manual inputs and CSVs now. Add PSA and RMM integrations
            after the workflow proves revenue.
          </p>
        </div>
        <div className="pricing-grid">
          <article className="price-card">
            <h3>Starter</h3>
            <p className="price">$29<span>/mo</span></p>
            <p>For owner-led MSPs producing up to 10 reports per month.</p>
          </article>
          <article className="price-card featured">
            <h3>Pro</h3>
            <p className="price">$79<span>/mo</span></p>
            <p>For growing teams producing up to 50 reports per month.</p>
          </article>
        </div>
      </section>
    </main>
  );
}
