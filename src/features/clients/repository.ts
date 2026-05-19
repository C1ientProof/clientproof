import { DEMO_REPORTS, DEMO_WORKSPACE } from "@/features/reports/demo-data";
import {
  getOrCreateWorkspace,
  listWorkspaceReports,
  optionalString,
  stringOrFallback,
  type SupabaseServerClient,
  type WorkspaceSummary,
} from "@/features/reports/repository";
import type { Report } from "@/features/reports/types";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Client, ClientsWorkspaceResult } from "./types";
import type { ClientPayload } from "./persistence";

type ClientRow = {
  id?: unknown;
  name?: unknown;
  contact_name?: unknown;
  contact_email?: unknown;
  industry?: unknown;
  updated_at?: unknown;
};

export class ClientAuthError extends Error {
  constructor() {
    super("Authentication required.");
    this.name = "ClientAuthError";
  }
}

export class ClientAccessError extends Error {
  constructor() {
    super("Client not found.");
    this.name = "ClientAccessError";
  }
}

export class ClientDeleteBlockedError extends Error {
  constructor() {
    super("Clients with reports cannot be deleted.");
    this.name = "ClientDeleteBlockedError";
  }
}

function normalizeDate(value: unknown) {
  return stringOrFallback(value, new Date().toISOString()).slice(0, 10);
}

function reportKey(report: Report) {
  return report.clientId ?? report.client;
}

export function buildClientSummaries({
  rows,
  reports,
}: {
  rows: ClientRow[];
  reports: Report[];
}): Client[] {
  return rows
    .map((row) => {
      const id = stringOrFallback(row.id, stringOrFallback(row.name, "demo"));
      const clientReports = reports.filter((report) => reportKey(report) === id);
      const fallbackReports = clientReports.length > 0
        ? clientReports
        : reports.filter((report) => report.client === row.name);
      const publishedCount = fallbackReports.filter(
        (report) => report.status === "published",
      ).length;
      const lastReport = [...fallbackReports].sort((a, b) =>
        b.updatedAt.localeCompare(a.updatedAt),
      )[0];

      const contactName = optionalString(row.contact_name);
      const contactEmail = optionalString(row.contact_email);
      const industry = optionalString(row.industry);

      const updatedAt = [normalizeDate(row.updated_at), lastReport?.updatedAt]
        .filter((value): value is string => typeof value === "string")
        .sort((a, b) => b.localeCompare(a))[0];

      return {
        id,
        name: stringOrFallback(row.name, "Unknown client"),
        ...(contactName ? { contactName } : {}),
        ...(contactEmail ? { contactEmail } : {}),
        ...(industry ? { industry } : {}),
        reportCount: fallbackReports.length,
        publishedCount,
        updatedAt: updatedAt ?? normalizeDate(row.updated_at),
        ...(lastReport ? { lastReport } : {}),
      };
    })
    .sort((a, b) => {
      const byActivity = b.updatedAt.localeCompare(a.updatedAt);
      return byActivity !== 0 ? byActivity : a.name.localeCompare(b.name);
    });
}

function demoClients(): ClientsWorkspaceResult {
  const names = [...new Set(DEMO_REPORTS.map((report) => report.client))];

  return {
    workspace: {
      id: "demo",
      ...DEMO_WORKSPACE,
    },
    clients: buildClientSummaries({
      rows: names.map((name) => ({
        id: name,
        name,
        updated_at: DEMO_REPORTS.find((report) => report.client === name)
          ?.updatedAt,
      })),
      reports: DEMO_REPORTS,
    }),
    source: "demo",
  };
}

async function requireClientContext(): Promise<{
  supabase: SupabaseServerClient;
  workspace: WorkspaceSummary;
}> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new ClientAuthError();
  }

  return {
    supabase,
    workspace: await getOrCreateWorkspace(supabase, user),
  };
}

async function listClientRows(
  supabase: SupabaseServerClient,
  organizationId: string,
) {
  const { data, error } = await supabase
    .from("clients")
    .select("id, name, contact_name, contact_email, industry, updated_at")
    .eq("organization_id", organizationId)
    .order("updated_at", { ascending: false });

  if (error) {
    throw error;
  }

  return (data ?? []) as ClientRow[];
}

async function getClientById({
  clientId,
  organizationId,
  supabase,
}: {
  clientId: string;
  organizationId: string;
  supabase: SupabaseServerClient;
}) {
  const { data, error } = await supabase
    .from("clients")
    .select("id, name, contact_name, contact_email, industry, updated_at")
    .eq("organization_id", organizationId)
    .eq("id", clientId)
    .maybeSingle();

  if (error) {
    throw error;
  }

  if (!data) {
    throw new ClientAccessError();
  }

  const reports = await listWorkspaceReports(supabase, organizationId);
  return buildClientSummaries({
    rows: [data as ClientRow],
    reports,
  })[0];
}

export async function getWorkspaceClients(): Promise<ClientsWorkspaceResult> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return demoClients();
  }

  try {
    const workspace = await getOrCreateWorkspace(supabase, user);
    const [rows, reports] = await Promise.all([
      listClientRows(supabase, workspace.id),
      listWorkspaceReports(supabase, workspace.id),
    ]);

    return {
      workspace,
      clients: buildClientSummaries({ rows, reports }),
      source: "supabase",
    };
  } catch {
    return demoClients();
  }
}

export async function createWorkspaceClient(payload: ClientPayload) {
  const { supabase, workspace } = await requireClientContext();

  const { data: existing, error: existingError } = await supabase
    .from("clients")
    .select("id")
    .eq("organization_id", workspace.id)
    .eq("name", payload.name)
    .maybeSingle();

  if (existingError) {
    throw existingError;
  }

  if (existing?.id) {
    const { error: updateError } = await supabase
      .from("clients")
      .update({
        contact_name: payload.contactName ?? null,
        contact_email: payload.contactEmail ?? null,
        industry: payload.industry ?? null,
      })
      .eq("id", existing.id as string)
      .eq("organization_id", workspace.id);

    if (updateError) {
      throw updateError;
    }

    return getClientById({
      clientId: existing.id as string,
      organizationId: workspace.id,
      supabase,
    });
  }

  const { data, error } = await supabase
    .from("clients")
    .insert({
      organization_id: workspace.id,
      name: payload.name,
      contact_name: payload.contactName ?? null,
      contact_email: payload.contactEmail ?? null,
      industry: payload.industry ?? null,
    })
    .select("id")
    .single();

  if (error) {
    throw error;
  }

  return getClientById({
    clientId: data.id as string,
    organizationId: workspace.id,
    supabase,
  });
}

export async function updateWorkspaceClient(
  clientId: string,
  payload: ClientPayload,
) {
  const { supabase, workspace } = await requireClientContext();
  const { error } = await supabase
    .from("clients")
    .update({
      name: payload.name,
      contact_name: payload.contactName ?? null,
      contact_email: payload.contactEmail ?? null,
      industry: payload.industry ?? null,
    })
    .eq("id", clientId)
    .eq("organization_id", workspace.id);

  if (error) {
    throw error;
  }

  return getClientById({
    clientId,
    organizationId: workspace.id,
    supabase,
  });
}

export async function deleteWorkspaceClient(clientId: string) {
  const { supabase, workspace } = await requireClientContext();
  await getClientById({
    clientId,
    organizationId: workspace.id,
    supabase,
  });

  const { count, error: countError } = await supabase
    .from("reports")
    .select("id", { count: "exact", head: true })
    .eq("organization_id", workspace.id)
    .eq("client_id", clientId);

  if (countError) {
    throw countError;
  }

  if ((count ?? 0) > 0) {
    throw new ClientDeleteBlockedError();
  }

  const { data, error } = await supabase
    .from("clients")
    .delete()
    .eq("id", clientId)
    .eq("organization_id", workspace.id)
    .select("id")
    .maybeSingle();

  if (error) {
    throw error;
  }

  if (!data) {
    throw new ClientAccessError();
  }
}
