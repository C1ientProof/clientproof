import type { User } from "@supabase/supabase-js";
import { DEMO_REPORTS, DEMO_WORKSPACE, getPublishedReportByToken } from "./demo-data";
import {
  metricsFromGenerationInput,
  periodDates,
  periodLabel,
  type ReportGenerationInput,
} from "./generation";
import type { ReportUpdatePayload } from "./persistence";
import type { Report, ReportMetric, ReportSection, ReportStatus } from "./types";
import { getWorkspaceEntitlement } from "@/features/billing/repository";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export type SupabaseServerClient = Awaited<
  ReturnType<typeof createSupabaseServerClient>
>;

export type WorkspaceSummary = {
  id: string;
  name: string;
  ownerName: string;
  ownerEmail: string;
};

export type ReportsWorkspaceResult = {
  workspace: WorkspaceSummary;
  reports: Report[];
  source: "supabase" | "demo";
};

export class ReportLimitError extends Error {
  constructor() {
    super("Report generation limit reached.");
    this.name = "ReportLimitError";
  }
}

export class ReportAuthError extends Error {
  constructor() {
    super("Authentication required.");
    this.name = "ReportAuthError";
  }
}

export class ReportAccessError extends Error {
  constructor() {
    super("Report not found.");
    this.name = "ReportAccessError";
  }
}

type ReportRow = {
  id?: unknown;
  title?: unknown;
  status?: unknown;
  share_token?: unknown;
  published_at?: unknown;
  updated_at?: unknown;
  period_start?: unknown;
  period_end?: unknown;
  clients?: unknown;
  report_inputs?: unknown;
  report_sections?: unknown;
};

const REPORT_STATUS: ReportStatus[] = [
  "draft",
  "generated",
  "published",
  "archived",
];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function firstRecord(value: unknown): Record<string, unknown> | undefined {
  if (Array.isArray(value)) {
    return value.find(isRecord);
  }

  return isRecord(value) ? value : undefined;
}

export function stringOrFallback(value: unknown, fallback: string) {
  return typeof value === "string" && value.trim().length > 0
    ? value
    : fallback;
}

export function optionalString(value: unknown) {
  return typeof value === "string" && value.trim().length > 0
    ? value.trim()
    : undefined;
}

function normalizeDate(value: unknown) {
  return stringOrFallback(value, new Date().toISOString()).slice(0, 10);
}

function formatPeriod(start: string, end: string) {
  const startDate = new Date(`${start}T00:00:00`);
  const endDate = new Date(`${end}T00:00:00`);

  if (
    startDate.getFullYear() === endDate.getFullYear() &&
    startDate.getMonth() === endDate.getMonth()
  ) {
    return startDate.toLocaleDateString("en-US", {
      month: "long",
      year: "numeric",
    });
  }

  return `${start} to ${end}`;
}

function normalizeStatus(value: unknown): ReportStatus {
  return REPORT_STATUS.includes(value as ReportStatus)
    ? (value as ReportStatus)
    : "draft";
}

function normalizeMetrics(value: unknown): ReportMetric[] {
  const source = isRecord(value) && Array.isArray(value.metrics)
    ? value.metrics
    : value;
  const metrics = Array.isArray(source) ? source : [];

  return metrics.flatMap((item) => {
    if (!isRecord(item)) return [];

    const label = stringOrFallback(item.label, "");
    const metricValue = stringOrFallback(item.value, "");

    if (!label || !metricValue) {
      return [];
    }

    const metric: ReportMetric = {
      label,
      value: metricValue,
    };

    if (typeof item.hint === "string" && item.hint.trim().length > 0) {
      metric.hint = item.hint;
    }

    return [metric];
  });
}

function normalizeSections(value: unknown): ReportSection[] {
  const sections = Array.isArray(value) ? value.filter(isRecord) : [];

  return sections
    .sort((a, b) => {
      const aSort = a.sort_order ?? a.sortOrder;
      const bSort = b.sort_order ?? b.sortOrder;
      const aOrder = typeof aSort === "number" ? aSort : 0;
      const bOrder = typeof bSort === "number" ? bSort : 0;
      return aOrder - bOrder;
    })
    .map((section, index) => {
      const sectionKey = stringOrFallback(
        section.section_key ?? section.sectionKey,
        stringOrFallback(section.id, `section-${index + 1}`),
      );

      return {
        id: sectionKey,
        label: `Section ${String(index + 1).padStart(2, "0")}`,
        heading: stringOrFallback(section.heading, "Untitled section"),
        body: stringOrFallback(section.body, ""),
      };
    });
}

export function mapReportRowToReport(row: ReportRow): Report {
  const client = firstRecord(row.clients);
  const input = firstRecord(row.report_inputs);
  const periodStart = normalizeDate(row.period_start);
  const periodEnd = normalizeDate(row.period_end);
  const clientId = optionalString(client?.id);

  return {
    id: stringOrFallback(row.id, "unknown-report"),
    ...(clientId ? { clientId } : {}),
    client: stringOrFallback(client?.name, "Unknown client"),
    title: stringOrFallback(row.title, "Untitled report"),
    period: formatPeriod(periodStart, periodEnd),
    status: normalizeStatus(row.status),
    updatedAt: normalizeDate(row.updated_at),
    publishedAt:
      typeof row.published_at === "string" ? normalizeDate(row.published_at) : undefined,
    token:
      typeof row.share_token === "string" && row.share_token.trim().length > 0
        ? row.share_token
        : undefined,
    metrics: normalizeMetrics(input?.metrics),
    sections: normalizeSections(row.report_sections),
  };
}

function userDisplay(user: User) {
  const email = user.email ?? "you@example.com";
  const name = email.split("@")[0]?.replace(/[._-]+/g, " ") ?? "Workspace owner";

  return {
    ownerEmail: email,
    ownerName: name
      .split(" ")
      .filter(Boolean)
      .map((part) => `${part[0]?.toUpperCase() ?? ""}${part.slice(1)}`)
      .join(" "),
  };
}

function workspaceNameFromUser(user: User) {
  const metadataName = user.user_metadata?.workspace_name;
  return typeof metadataName === "string" && metadataName.trim().length > 1
    ? metadataName.trim()
    : "My QBR Workspace";
}

export async function getOrCreateWorkspace(
  supabase: SupabaseServerClient,
  user: User,
): Promise<WorkspaceSummary> {
  const { data: memberships, error } = await supabase
    .from("organization_members")
    .select("organization_id, organizations(id, name)")
    .eq("user_id", user.id)
    .limit(1);

  if (error) {
    throw error;
  }

  const membership = memberships?.[0] as
    | { organization_id?: string; organizations?: unknown }
    | undefined;
  const organization = firstRecord(membership?.organizations);
  const display = userDisplay(user);

  if (membership?.organization_id && organization?.name) {
    return {
      id: membership.organization_id,
      name: stringOrFallback(organization.name, "My QBR Workspace"),
      ...display,
    };
  }

  const { data: createdOrganization, error: organizationError } = await supabase
    .from("organizations")
    .insert({
      name: workspaceNameFromUser(user),
      created_by: user.id,
    })
    .select("id, name")
    .single();

  if (organizationError) {
    throw organizationError;
  }

  const organizationId = createdOrganization.id as string;

  const { error: membershipError } = await supabase
    .from("organization_members")
    .insert({
      organization_id: organizationId,
      user_id: user.id,
      role: "owner",
    });

  if (membershipError) {
    throw membershipError;
  }

  await supabase.from("billing_customers").insert({
    organization_id: organizationId,
    status: "inactive",
    plan_key: "starter",
  });

  return {
    id: organizationId,
    name: stringOrFallback(createdOrganization.name, "My QBR Workspace"),
    ...display,
  };
}

async function seedSampleReportsIfEmpty(
  supabase: SupabaseServerClient,
  organizationId: string,
) {
  const { count, error } = await supabase
    .from("reports")
    .select("id", { count: "exact", head: true })
    .eq("organization_id", organizationId);

  if (error) {
    throw error;
  }

  if ((count ?? 0) > 0) {
    return;
  }

  for (const report of DEMO_REPORTS.slice(0, 2)) {
    const { data: existingClient, error: existingClientError } = await supabase
      .from("clients")
      .select("id")
      .eq("organization_id", organizationId)
      .eq("name", report.client)
      .maybeSingle();

    if (existingClientError) {
      throw existingClientError;
    }

    const { data: insertedClient, error: insertedClientError } = existingClient
      ? { data: existingClient, error: null }
      : await supabase
          .from("clients")
          .insert({
            organization_id: organizationId,
            name: report.client,
          })
          .select("id")
          .single();

    if (insertedClientError) {
      throw insertedClientError;
    }

    const client = insertedClient;

    if (!client?.id) {
      throw new Error("Unable to create seed client.");
    }

    const periodStart =
      report.period === "March 2026" ? "2026-03-01" : "2026-04-01";
    const periodEnd =
      report.period === "March 2026" ? "2026-03-31" : "2026-04-30";

    const { data: createdReport, error: reportError } = await supabase
      .from("reports")
      .insert({
        organization_id: organizationId,
        client_id: client.id,
        title: report.title,
        period_start: periodStart,
        period_end: periodEnd,
        status: report.status,
        published_at:
          report.status === "published"
            ? `${report.publishedAt ?? "2026-05-04"}T12:00:00.000Z`
            : null,
      })
      .select("id")
      .single();

    if (reportError) {
      throw reportError;
    }

    const reportId = createdReport.id as string;

    const { error: inputError } = await supabase.from("report_inputs").insert({
      report_id: reportId,
      metrics: { metrics: report.metrics },
      source_notes: "Seeded sample report for onboarding.",
    });

    if (inputError) {
      throw inputError;
    }

    const { error: sectionsError } = await supabase
      .from("report_sections")
      .insert(
        report.sections.map((section, index) => ({
          report_id: reportId,
          section_key: section.id,
          heading: section.heading,
          body: section.body,
          sort_order: index + 1,
        })),
      );

    if (sectionsError) {
      throw sectionsError;
    }
  }
}

export async function listWorkspaceReports(
  supabase: SupabaseServerClient,
  organizationId: string,
) {
  const { data, error } = await supabase
    .from("reports")
    .select(
      `
        id,
        title,
        status,
        share_token,
        published_at,
        updated_at,
        period_start,
        period_end,
        clients(id, name),
        report_inputs(metrics),
        report_sections(id, section_key, heading, body, sort_order)
      `,
    )
    .eq("organization_id", organizationId)
    .order("updated_at", { ascending: false });

  if (error) {
    throw error;
  }

  return (data ?? []).map((row) => mapReportRowToReport(row as ReportRow));
}

async function getWorkspaceReportFromSupabase(
  supabase: SupabaseServerClient,
  organizationId: string,
  reportId: string,
) {
  const { data, error } = await supabase
    .from("reports")
    .select(
      `
        id,
        title,
        status,
        share_token,
        published_at,
        updated_at,
        period_start,
        period_end,
        clients(id, name),
        report_inputs(metrics),
        report_sections(id, section_key, heading, body, sort_order)
      `,
    )
    .eq("organization_id", organizationId)
    .eq("id", reportId)
    .maybeSingle();

  if (error) {
    throw error;
  }

  return data ? mapReportRowToReport(data as ReportRow) : undefined;
}

async function requireEditableReport(reportId: string) {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new ReportAuthError();
  }

  const workspace = await getOrCreateWorkspace(supabase, user);
  const report = await getWorkspaceReportFromSupabase(
    supabase,
    workspace.id,
    reportId,
  );

  if (!report) {
    throw new ReportAccessError();
  }

  return {
    report,
    supabase,
    user,
    workspace,
  };
}

async function recordReportEvent({
  eventType,
  metadata,
  organizationId,
  reportId,
  supabase,
  userId,
}: {
  eventType: string;
  metadata?: Record<string, unknown>;
  organizationId: string;
  reportId: string;
  supabase: SupabaseServerClient;
  userId: string;
}) {
  await supabase.from("report_events").insert({
    report_id: reportId,
    organization_id: organizationId,
    actor_user_id: userId,
    event_type: eventType,
    metadata: metadata ?? {},
  });
}

export async function getWorkspaceReports(): Promise<ReportsWorkspaceResult> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      workspace: {
        id: "demo",
        ...DEMO_WORKSPACE,
      },
      reports: DEMO_REPORTS,
      source: "demo",
    };
  }

  try {
    const workspace = await getOrCreateWorkspace(supabase, user);
    await seedSampleReportsIfEmpty(supabase, workspace.id);
    const reports = await listWorkspaceReports(supabase, workspace.id);

    return {
      workspace,
      reports,
      source: "supabase",
    };
  } catch {
    return {
      workspace: {
        id: "demo",
        ...DEMO_WORKSPACE,
      },
      reports: DEMO_REPORTS,
      source: "demo",
    };
  }
}

export async function getWorkspaceReportById(id: string): Promise<Report | undefined> {
  const { reports } = await getWorkspaceReports();
  return reports.find((report) => report.id === id);
}

type ReportCopySource = {
  client_id?: unknown;
  title?: unknown;
  period_start?: unknown;
  period_end?: unknown;
  report_inputs?: unknown;
  report_sections?: unknown;
};

function jsonRecordOrFallback(value: unknown) {
  return isRecord(value) ? value : {};
}

function jsonArrayOrFallback(value: unknown) {
  return Array.isArray(value) ? value : [];
}

async function getReportCopySource({
  organizationId,
  reportId,
  supabase,
}: {
  organizationId: string;
  reportId: string;
  supabase: SupabaseServerClient;
}) {
  const { data, error } = await supabase
    .from("reports")
    .select(
      `
        client_id,
        title,
        period_start,
        period_end,
        report_inputs(source_notes, metrics, csv_summary, uploaded_files),
        report_sections(section_key, heading, body, sort_order)
      `,
    )
    .eq("organization_id", organizationId)
    .eq("id", reportId)
    .maybeSingle();

  if (error) {
    throw error;
  }

  if (!data) {
    throw new ReportAccessError();
  }

  return data as ReportCopySource;
}

export async function getPublishedReport(token: string): Promise<Report | undefined> {
  const supabase = await createSupabaseServerClient();

  try {
    const { data, error } = await supabase
      .rpc("get_published_report_by_token", { p_share_token: token })
      .maybeSingle();

    if (error) {
      throw error;
    }

    if (isRecord(data) && isRecord(data.report)) {
      const report = data.report;
      const sections = data.sections;

      return mapReportRowToReport({
        id: report.id,
        title: report.title,
        status: "published",
        share_token: token,
        published_at: report.publishedAt,
        updated_at: report.publishedAt,
        period_start: report.periodStart,
        period_end: report.periodEnd,
        clients: { name: report.clientName },
        report_inputs: { metrics: report.metrics },
        report_sections: sections,
      });
    }
  } catch {
    // Fall through to the static demo report for local/bootstrap environments.
  }

  return getPublishedReportByToken(token);
}

export async function createGeneratedReport({
  input,
  sections,
}: {
  input: ReportGenerationInput;
  sections: ReportSection[];
}): Promise<string> {
  const { reports, source, workspace } = await getWorkspaceReports();

  if (source !== "supabase") {
    throw new Error("Supabase workspace is not available.");
  }

  const entitlement = await getWorkspaceEntitlement(workspace.id, reports.length);

  if (!entitlement.active && entitlement.reportsUsed >= entitlement.reportsLimit) {
    throw new ReportLimitError();
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("Authentication required.");
  }

  const { data: existingClient, error: existingClientError } = await supabase
    .from("clients")
    .select("id")
    .eq("organization_id", workspace.id)
    .eq("name", input.client)
    .maybeSingle();

  if (existingClientError) {
    throw existingClientError;
  }

  const { data: client, error: clientError } = existingClient
    ? { data: existingClient, error: null }
    : await supabase
        .from("clients")
        .insert({
          organization_id: workspace.id,
          name: input.client,
        })
        .select("id")
        .single();

  if (clientError) {
    throw clientError;
  }

  const { periodStart, periodEnd } = periodDates(input);

  const { data: report, error: reportError } = await supabase
    .from("reports")
    .insert({
      organization_id: workspace.id,
      client_id: client.id,
      title: `${periodLabel(input)} value report`,
      period_start: periodStart,
      period_end: periodEnd,
      status: "generated",
      created_by: user.id,
    })
    .select("id")
    .single();

  if (reportError) {
    throw reportError;
  }

  const reportId = report.id as string;

  const { error: inputError } = await supabase.from("report_inputs").insert({
    report_id: reportId,
    source_notes: [
      input.summary,
      input.wins,
      input.nextAction,
    ]
      .filter(Boolean)
      .join("\n\n"),
    metrics: {
      metrics: metricsFromGenerationInput(input),
    },
  });

  if (inputError) {
    throw inputError;
  }

  const { error: sectionsError } = await supabase
    .from("report_sections")
    .insert(
      sections.map((section, index) => ({
        report_id: reportId,
        section_key: section.id,
        heading: section.heading,
        body: section.body,
        sort_order: index + 1,
      })),
    );

  if (sectionsError) {
    throw sectionsError;
  }

  return reportId;
}

export async function updateWorkspaceReport(
  reportId: string,
  payload: ReportUpdatePayload,
) {
  const { supabase, user, workspace } = await requireEditableReport(reportId);

  const { error: reportError } = await supabase
    .from("reports")
    .update({
      title: payload.title,
    })
    .eq("id", reportId)
    .eq("organization_id", workspace.id);

  if (reportError) {
    throw reportError;
  }

  const { error: sectionsError } = await supabase.from("report_sections").upsert(
    payload.sections.map((section, index) => ({
      report_id: reportId,
      section_key: section.id,
      heading: section.heading,
      body: section.body,
      sort_order: index + 1,
    })),
    { onConflict: "report_id,section_key" },
  );

  if (sectionsError) {
    throw sectionsError;
  }

  await recordReportEvent({
    eventType: "report.updated",
    metadata: { section_count: payload.sections.length },
    organizationId: workspace.id,
    reportId,
    supabase,
    userId: user.id,
  });

  const updated = await getWorkspaceReportFromSupabase(
    supabase,
    workspace.id,
    reportId,
  );

  if (!updated) {
    throw new ReportAccessError();
  }

  return updated;
}

export async function publishWorkspaceReport(
  reportId: string,
  payload: ReportUpdatePayload,
) {
  const { supabase, user, workspace } = await requireEditableReport(reportId);
  await updateWorkspaceReport(reportId, payload);

  const { error: publishError } = await supabase
    .from("reports")
    .update({
      status: "published",
      published_at: new Date().toISOString(),
    })
    .eq("id", reportId)
    .eq("organization_id", workspace.id);

  if (publishError) {
    throw publishError;
  }

  await recordReportEvent({
    eventType: "report.published",
    organizationId: workspace.id,
    reportId,
    supabase,
    userId: user.id,
  });

  const published = await getWorkspaceReportFromSupabase(
    supabase,
    workspace.id,
    reportId,
  );

  if (!published) {
    throw new ReportAccessError();
  }

  return published;
}

export async function archiveWorkspaceReport(reportId: string) {
  const { supabase, user, workspace } = await requireEditableReport(reportId);

  const { error } = await supabase
    .from("reports")
    .update({
      status: "archived",
    })
    .eq("id", reportId)
    .eq("organization_id", workspace.id);

  if (error) {
    throw error;
  }

  await recordReportEvent({
    eventType: "report.archived",
    organizationId: workspace.id,
    reportId,
    supabase,
    userId: user.id,
  });

  const archived = await getWorkspaceReportFromSupabase(
    supabase,
    workspace.id,
    reportId,
  );

  if (!archived) {
    throw new ReportAccessError();
  }

  return archived;
}

export async function duplicateWorkspaceReport(reportId: string) {
  const { supabase, user, workspace } = await requireEditableReport(reportId);
  const source = await getReportCopySource({
    organizationId: workspace.id,
    reportId,
    supabase,
  });
  const clientId = stringOrFallback(source.client_id, "");

  if (!clientId) {
    throw new ReportAccessError();
  }

  const { data: createdReport, error: reportError } = await supabase
    .from("reports")
    .insert({
      organization_id: workspace.id,
      client_id: clientId,
      title: `${stringOrFallback(source.title, "Untitled report")} (copy)`,
      period_start: stringOrFallback(
        source.period_start,
        new Date().toISOString().slice(0, 10),
      ),
      period_end: stringOrFallback(
        source.period_end,
        new Date().toISOString().slice(0, 10),
      ),
      status: "draft",
      created_by: user.id,
    })
    .select("id")
    .single();

  if (reportError) {
    throw reportError;
  }

  const newReportId = createdReport.id as string;
  const input = firstRecord(source.report_inputs);
  const { error: inputError } = await supabase.from("report_inputs").insert({
    report_id: newReportId,
    source_notes: stringOrFallback(input?.source_notes, ""),
    metrics: jsonRecordOrFallback(input?.metrics),
    csv_summary: jsonRecordOrFallback(input?.csv_summary),
    uploaded_files: jsonArrayOrFallback(input?.uploaded_files),
  });

  if (inputError) {
    throw inputError;
  }

  const sections = Array.isArray(source.report_sections)
    ? source.report_sections.filter(isRecord)
    : [];

  if (sections.length > 0) {
    const { error: sectionsError } = await supabase
      .from("report_sections")
      .insert(
        sections.map((section, index) => ({
          report_id: newReportId,
          section_key: stringOrFallback(
            section.section_key,
            `section-${index + 1}`,
          ),
          heading: stringOrFallback(section.heading, "Untitled section"),
          body: stringOrFallback(section.body, ""),
          sort_order:
            typeof section.sort_order === "number" ? section.sort_order : index + 1,
        })),
      );

    if (sectionsError) {
      throw sectionsError;
    }
  }

  await recordReportEvent({
    eventType: "report.duplicated",
    metadata: { source_report_id: reportId },
    organizationId: workspace.id,
    reportId: newReportId,
    supabase,
    userId: user.id,
  });

  const duplicated = await getWorkspaceReportFromSupabase(
    supabase,
    workspace.id,
    newReportId,
  );

  if (!duplicated) {
    throw new ReportAccessError();
  }

  return duplicated;
}
