import Stripe from "stripe";
import { getRequiredEnv } from "@/lib/env";

export function createStripeClient() {
  return new Stripe(getRequiredEnv(process.env, "STRIPE_SECRET_KEY"), {
    appInfo: {
      name: "ClientProof",
      version: "0.1.0",
    },
  });
}

export function getStripePriceForPlan(planKey: string) {
  if (planKey === "starter") {
    return getRequiredEnv(process.env, "STRIPE_PRICE_STARTER");
  }

  if (planKey === "pro") {
    return getRequiredEnv(process.env, "STRIPE_PRICE_PRO");
  }

  throw new Error(`Unsupported Stripe plan: ${planKey}`);
}
