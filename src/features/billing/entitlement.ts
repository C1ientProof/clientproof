export type PlanId = "trial" | "starter" | "pro";

export type Entitlement = {
  plan: PlanId;
  planLabel: string;
  active: boolean;
  reportsUsed: number;
  reportsLimit: number;
};

/**
 * Demo entitlement state. In production this is derived from Stripe webhook
 * state. The demo renders the "trial" case so the Stripe-gating story is
 * visible on the dashboard without blocking access to anything.
 */
export const DEMO_ENTITLEMENT: Entitlement = {
  plan: "trial",
  planLabel: "Free trial",
  active: false,
  reportsUsed: 2,
  reportsLimit: 3,
};
