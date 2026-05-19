import {
  blockedEntitlement,
  DEMO_ENTITLEMENT,
  entitlementFromBilling,
} from "./entitlement";
import type { Entitlement } from "./entitlement";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function getWorkspaceEntitlement(
  organizationId: string,
  reportsUsed: number,
): Promise<Entitlement> {
  if (organizationId === "demo") {
    return {
      ...DEMO_ENTITLEMENT,
      reportsUsed,
    };
  }

  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("billing_customers")
      .select("status, plan_key")
      .eq("organization_id", organizationId)
      .maybeSingle();

    if (error) {
      throw error;
    }

    return entitlementFromBilling(data?.status, data?.plan_key, reportsUsed);
  } catch {
    return blockedEntitlement(reportsUsed);
  }
}
