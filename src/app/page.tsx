import Link from "next/link";
import type { Route } from "next";
import { Button } from "@/components/ui/Button";
import { MetricGrid } from "@/components/ui/MetricPanel";
import { BRAND } from "@/lib/brand";

const PREVIEW_METRICS = [
  { label: "Tickets closed", value: "142" },
  { label: "Risks prevented", value: "9" },
  { label: "Hours saved", value: "18 hrs" },
];

export default function HomePage() {
  return (
    <div className="site-shell">
      <header className="site-header">
        <Link className="brand" href="/" aria-label={`${BRAND.name} home`}>
          <span className="brand-mark">{BRAND.mark}</span>
          <span>{BRAND.name}</span>
        </Link>
        <nav className="site-nav" aria-label="Primary">
          <a href="#product">Product</a>
          <a href="#pricing">Pricing</a>
          <Link href={"/login" as Route}>Sign in</Link>
          <Link className="button button--secondary" href={"/signup" as Route}>
            Get started
          </Link>
        </nav>
      </header>

      <main>
        <section className="hero" id="product">
          <div className="hero-copy">
            <p className="hero__eyebrow">For MSPs &amp; service agencies</p>
            <h1>Turn MSP work into client-ready value reports.</h1>
            <p>
              {BRAND.name} takes rough tickets, service notes, monthly metrics,
              and security wins and turns them into polished reports your
              clients actually read — and renew on.
            </p>
            <div className="hero-actions">
              <Button href="/reports/new" size="lg">
                Create first report
              </Button>
              <Button href={`/r/${BRAND.demoReportToken}` as Route} size="lg" variant="secondary">
                View sample report
              </Button>
            </div>
            <p className="hero__note">
              Starts with manual inputs and CSV uploads. PSA and RMM
              integrations come after the workflow proves revenue.
            </p>
          </div>

          <div className="product-preview" aria-label={`${BRAND.name} report preview`}>
            <div className="preview-toolbar">
              <span>Acme Manufacturing</span>
              <strong>April 2026 value report</strong>
            </div>
            <MetricGrid metrics={PREVIEW_METRICS} columns={3} />
            <div className="preview-document">
              <p className="section-label">Executive summary</p>
              <p>
                Your team resolved the recurring workstation failures on the
                Lincoln Avenue floor, contained two phishing attempts before
                any credentials were exposed, and completed the firewall
                refresh ahead of renewal.
              </p>
              <p className="section-label">Recommended next action</p>
              <p>
                Approve endpoint policy hardening for finance users before the
                June audit window.
              </p>
            </div>
          </div>
        </section>

        <section className="pricing-section" id="pricing">
          <div>
            <h2>Simple pricing for the first reporting workflow.</h2>
            <p>
              Generation is subscription-gated through Stripe. Explore the demo
              workspace free — pay when you publish reports for real clients.
            </p>
          </div>
          <div className="pricing-grid">
            <article className="price-card">
              <div className="price-card__name">Starter</div>
              <div className="price-card__price">
                $29<span>/mo</span>
              </div>
              <p className="price-card__body">
                For owner-led MSPs producing a handful of reports each month.
              </p>
              <ul className="price-card__list">
                <li>Up to 25 reports per month</li>
                <li>Manual input and CSV upload</li>
                <li>Public share links and PDF export</li>
              </ul>
              <Button href="/signup" variant="secondary" block>
                Start with Starter
              </Button>
            </article>
            <article className="price-card price-card--featured">
              <div className="price-card__name">
                Pro
                <span className="price-card__tag">Most popular</span>
              </div>
              <div className="price-card__price">
                $79<span>/mo</span>
              </div>
              <p className="price-card__body">
                For growing teams running monthly reports across many clients.
              </p>
              <ul className="price-card__list">
                <li>Up to 100 reports per month</li>
                <li>Everything in Starter</li>
                <li>Higher client and workspace limits</li>
              </ul>
              <Button href="/signup" block>
                Start with Pro
              </Button>
            </article>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="site-footer__inner">
          <span>© 2026 {BRAND.name}</span>
          <nav className="site-footer__links" aria-label="Footer">
            <a href="#product">Product</a>
            <a href="#pricing">Pricing</a>
            <Link href={`/r/${BRAND.demoReportToken}` as Route}>
              Sample report
            </Link>
            <Link href={"/login" as Route}>Sign in</Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
