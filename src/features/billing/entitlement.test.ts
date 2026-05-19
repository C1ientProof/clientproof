import { describe, expect, it } from "vitest";
import { blockedEntitlement, entitlementFromBilling } from "./entitlement";

describe("entitlementFromBilling", () => {
  it("treats active and trialing Stripe subscriptions as paid access", () => {
    expect(entitlementFromBilling("active", "starter", 4)).toMatchObject({
      plan: "starter",
      planLabel: "Starter",
      active: true,
      reportsUsed: 4,
      reportsLimit: 25,
    });

    expect(entitlementFromBilling("trialing", "pro", 8)).toMatchObject({
      plan: "pro",
      planLabel: "Pro",
      active: true,
      reportsUsed: 8,
      reportsLimit: 100,
    });
  });

  it("keeps inactive billing on the free trial gate", () => {
    expect(entitlementFromBilling("inactive", null, 2)).toEqual({
      plan: "trial",
      planLabel: "Free trial",
      active: false,
      reportsUsed: 2,
      reportsLimit: 3,
    });
  });

  it("blocks generation when billing state cannot be checked", () => {
    expect(blockedEntitlement(1)).toEqual({
      plan: "trial",
      planLabel: "Billing check required",
      active: false,
      reportsUsed: 1,
      reportsLimit: 1,
    });
  });
});
