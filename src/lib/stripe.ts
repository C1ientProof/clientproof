import Stripe from "stripe";
import { getOptionalEnv, getRequiredEnv } from "@/lib/env";

let stripe: Stripe | undefined;

export function getStripe() {
  const secretKey =
    getOptionalEnv(process.env, "STRIPE_SECRET_KEY") ??
    getRequiredEnv(process.env, "STRIPE_SANDBOX_SECRET_KEY");

  stripe ??= new Stripe(secretKey, {
    apiVersion: "2026-04-22.dahlia",
    typescript: true,
  });

  return stripe;
}

export function getStripePriceId(plan: string | null | undefined) {
  const key = plan === "pro" ? "STRIPE_PRICE_PRO" : "STRIPE_PRICE_STARTER";
  return getRequiredEnv(process.env, key);
}
