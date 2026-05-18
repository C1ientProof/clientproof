import { describe, expect, it } from "vitest";
import { entitlementFromBilling } from "./entitlement";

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
});
