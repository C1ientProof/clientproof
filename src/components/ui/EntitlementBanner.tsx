import type { Entitlement } from "@/features/billing/entitlement";
import {
  createCheckoutSessionAction,
  createPortalSessionAction,
} from "@/app/billing/actions";

export function EntitlementBanner({ entitlement }: { entitlement: Entitlement }) {
  if (entitlement.active) {
    return (
      <div className="entitlement-banner entitlement-banner--active" role="status">
        <p className="entitlement-banner__text">
          <strong>{entitlement.planLabel}</strong> — report generation is active.
        </p>
        <span className="entitlement-banner__meter">
          {entitlement.reportsUsed} of {entitlement.reportsLimit} reports used
        </span>
        <form action={createPortalSessionAction}>
          <button className="entitlement-banner__link" type="submit">
            Manage billing
          </button>
        </form>
      </div>
    );
  }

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
      <form action={createCheckoutSessionAction}>
        <input type="hidden" name="plan" value="starter" />
        <button className="entitlement-banner__link" type="submit">
          Upgrade plan
        </button>
      </form>
    </div>
  );
}
