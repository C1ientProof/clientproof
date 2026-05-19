import { NextResponse } from "next/server";
import Stripe from "stripe";
import { getRequiredEnv } from "@/lib/env";
import { getStripe } from "@/lib/stripe";
import { createSupabaseServiceClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

function stripeId(value: string | { id: string } | null) {
  return typeof value === "string" ? value : value?.id ?? null;
}

function appSubscriptionStatus(status: Stripe.Subscription.Status) {
  if (status === "active" || status === "trialing") {
    return status;
  }

  if (status === "past_due") {
    return "past_due";
  }

  if (status === "canceled" || status === "unpaid") {
    return "canceled";
  }

  return "inactive";
}

function currentPeriodEnd(subscription: Stripe.Subscription) {
  const periodEnds = subscription.items.data
    .map((item) => item.current_period_end)
    .filter((value): value is number => typeof value === "number");

  if (periodEnds.length === 0) {
    return null;
  }

  return new Date(Math.max(...periodEnds) * 1000).toISOString();
}

async function syncSubscription(subscription: Stripe.Subscription) {
  const organizationId = subscription.metadata.organization_id;
  const customerId = stripeId(subscription.customer);

  if (!organizationId || !customerId) {
    return;
  }

  const supabase = createSupabaseServiceClient();
  const { error } = await supabase.from("billing_customers").upsert(
    {
      organization_id: organizationId,
      stripe_customer_id: customerId,
      stripe_subscription_id: subscription.id,
      status: appSubscriptionStatus(subscription.status),
      current_period_end: currentPeriodEnd(subscription),
      plan_key: subscription.metadata.plan_key || "starter",
    },
    { onConflict: "organization_id" },
  );

  if (error) {
    throw error;
  }
}

async function syncCheckoutSession(session: Stripe.Checkout.Session) {
  if (session.mode !== "subscription" || !session.subscription) {
    return;
  }

  const stripe = getStripe();
  const subscriptionId = stripeId(session.subscription);
  const organizationId = session.metadata?.organization_id ?? session.client_reference_id;
  const customerId = stripeId(session.customer);

  if (!subscriptionId || !organizationId || !customerId) {
    return;
  }

  const subscription = await stripe.subscriptions.retrieve(subscriptionId);
  await syncSubscription({
    ...subscription,
    metadata: {
      ...subscription.metadata,
      organization_id: subscription.metadata.organization_id ?? organizationId,
      plan_key:
        subscription.metadata.plan_key ?? session.metadata?.plan_key ?? "starter",
    },
  });
}

export async function POST(request: Request) {
  const body = await request.text();
  const signature = request.headers.get("stripe-signature");

  if (!signature) {
    return NextResponse.json({ error: "Missing signature" }, { status: 400 });
  }

  let event: Stripe.Event;

  try {
    event = getStripe().webhooks.constructEvent(
      body,
      signature,
      getRequiredEnv(process.env, "STRIPE_WEBHOOK_SECRET"),
    );
  } catch {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  try {
    switch (event.type) {
      case "checkout.session.completed":
        await syncCheckoutSession(event.data.object);
        break;
      case "customer.subscription.created":
      case "customer.subscription.updated":
      case "customer.subscription.deleted":
        await syncSubscription(event.data.object);
        break;
      default:
        break;
    }
  } catch {
    return NextResponse.json(
      { error: "Could not sync billing state" },
      { status: 500 },
    );
  }

  return NextResponse.json({ received: true });
}
