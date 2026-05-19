export type PlanId = "trial" | "starter" | "pro";
export type BillingStatus =
  | "inactive"
  | "trialing"
  | "active"
  | "past_due"
  | "canceled";

export type Entitlement = {
  plan: PlanId;
  planLabel: string;
  active: boolean;
  reportsUsed: number;
  reportsLimit: number;
};

const PLAN_LIMITS: Record<PlanId, number> = {
  trial: 3,
  starter: 25,
  pro: 100,
};

const PLAN_LABELS: Record<PlanId, string> = {
  trial: "Free trial",
  starter: "Starter",
  pro: "Pro",
};

function normalizePlan(planKey: string | null | undefined): PlanId {
  return planKey === "starter" || planKey === "pro" ? planKey : "trial";
}

export function entitlementFromBilling(
  status: BillingStatus | string | null | undefined,
  planKey: string | null | undefined,
  reportsUsed: number,
): Entitlement {
  const paid = status === "active" || status === "trialing";
  const plan = paid ? normalizePlan(planKey) : "trial";

  return {
    plan,
    planLabel: PLAN_LABELS[plan],
    active: paid,
    reportsUsed,
    reportsLimit: PLAN_LIMITS[plan],
  };
}

export const DEMO_ENTITLEMENT: Entitlement = entitlementFromBilling(
  "inactive",
  null,
  2,
);

export function blockedEntitlement(reportsUsed: number): Entitlement {
  return {
    plan: "trial",
    planLabel: "Billing check required",
    active: false,
    reportsUsed,
    reportsLimit: reportsUsed,
  };
}
