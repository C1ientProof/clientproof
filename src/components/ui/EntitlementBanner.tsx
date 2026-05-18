import type { Entitlement } from "@/features/billing/entitlement";

export function EntitlementBanner({ entitlement }: { entitlement: Entitlement }) {
  if (entitlement.active) return null;

  return (
    <div className="entitlement-banner" role="status">
      <p className="entitlement-banner__text">
        <strong>{entitlement.planLabel}</strong> — report generation is
        subscription-gated.
      </p>
      <span className="entitlement-banner__meter">
        {entitlement.reportsUsed} of {entitlement.reportsLimit} trial reports
        used
      </span>
      <a className="entitlement-banner__link" href="#pricing">
        Upgrade plan
      </a>
    </div>
  );
}
