"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { Route } from "next";
import { getAppUrl } from "@/lib/env";
import { getStripe, getStripePriceId } from "@/lib/stripe";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getWorkspaceReports } from "@/features/reports/repository";

function getCustomerId(value: unknown) {
  return typeof value === "string" && value.trim().length > 0 ? value : null;
}

async function requireBillingContext() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login" as Route);
  }

  const { source, workspace } = await getWorkspaceReports();

  if (source !== "supabase") {
    redirect("/dashboard?billing=setup-required" as Route);
  }

  return {
    supabase,
    user,
    workspace,
  };
}

async function getOrCreateStripeCustomer() {
  const { supabase, user, workspace } = await requireBillingContext();

  const { data: billing, error: billingError } = await supabase
    .from("billing_customers")
    .select("stripe_customer_id")
    .eq("organization_id", workspace.id)
    .maybeSingle();

  if (billingError) {
    throw billingError;
  }

  const existingCustomerId = getCustomerId(billing?.stripe_customer_id);

  if (existingCustomerId) {
    return {
      customerId: existingCustomerId,
      workspace,
      supabase,
    };
  }

  const stripe = getStripe();
  const customer = await stripe.customers.create({
    email: user.email,
    name: workspace.name,
    metadata: {
      organization_id: workspace.id,
    },
  });

  const { error: upsertError } = await supabase.from("billing_customers").upsert(
    {
      organization_id: workspace.id,
      stripe_customer_id: customer.id,
      status: "inactive",
    },
    { onConflict: "organization_id" },
  );

  if (upsertError) {
    throw upsertError;
  }

  return {
    customerId: customer.id,
    workspace,
    supabase,
  };
}

export async function createCheckoutSessionAction(formData: FormData) {
  const plan = formData.get("plan") === "pro" ? "pro" : "starter";
  const { customerId, workspace } = await getOrCreateStripeCustomer();
  const appUrl = getAppUrl();
  const stripe = getStripe();

  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    customer: customerId,
    line_items: [
      {
        price: getStripePriceId(plan),
        quantity: 1,
      },
    ],
    allow_promotion_codes: true,
    client_reference_id: workspace.id,
    metadata: {
      organization_id: workspace.id,
      plan_key: plan,
    },
    subscription_data: {
      metadata: {
        organization_id: workspace.id,
        plan_key: plan,
      },
    },
    success_url: `${appUrl}/dashboard?checkout=success&session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${appUrl}/dashboard?checkout=cancelled`,
  });

  if (!session.url) {
    redirect("/dashboard?checkout=unavailable" as Route);
  }

  redirect(session.url as Route);
}

export async function createPortalSessionAction() {
  const { customerId } = await getOrCreateStripeCustomer();
  const stripe = getStripe();
  const session = await stripe.billingPortal.sessions.create({
    customer: customerId,
    return_url: `${getAppUrl()}/dashboard`,
  });

  revalidatePath("/dashboard");
  redirect(session.url as Route);
}
