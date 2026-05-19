import Link from "next/link";
import type { Metadata } from "next";
import type { Route } from "next";
import { AppShell } from "@/components/ui/AppShell";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageHeader } from "@/components/ui/PageHeader";
import { getWorkspaceEntitlement } from "@/features/billing/repository";
import { getWorkspaceReports } from "@/features/reports/repository";
import type { Report } from "@/features/reports/types";
import { BRAND } from "@/lib/brand";

export const metadata: Metadata = {
  title: `Clients — ${BRAND.name}`,
};

type ClientSummary = {
  name: string;
  lastReport?: Report;
  publishedCount: number;
  reportCount: number;
  updatedAt: string;
};

function buildClientSummaries(reports: Report[]) {
  const clients = new Map<string, ClientSummary>();

  reports.forEach((report) => {
    const existing = clients.get(report.client);
    const current: ClientSummary = existing ?? {
      name: report.client,
      publishedCount: 0,
      reportCount: 0,
      updatedAt: report.updatedAt,
    };

    current.reportCount += 1;
    if (report.status === "published") {
      current.publishedCount += 1;
    }

    if (!current.lastReport || report.updatedAt > current.updatedAt) {
      current.lastReport = report;
      current.updatedAt = report.updatedAt;
    }

    clients.set(report.client, current);
  });

  return [...clients.values()].sort((a, b) =>
    b.updatedAt.localeCompare(a.updatedAt),
  );
}

function reportPath(report: Report | undefined) {
  return report ? (`/reports/${report.id}` as Route) : ("/reports/new" as Route);
}

function newReportPath(client: string) {
  return `/reports/new?client=${encodeURIComponent(client)}` as Route;
}

export default async function ClientsPage() {
  const { reports, workspace } = await getWorkspaceReports();
  const entitlement = await getWorkspaceEntitlement(workspace.id, reports.length);
  const clients = buildClientSummaries(reports);

  return (
    <AppShell active="clients" entitlement={entitlement} workspace={workspace}>
      <PageHeader
        title="Clients"
        subtitle="Clients with generated, draft, or published value reports."
        action={
          <Button href="/reports/new" size="lg">
            New report
          </Button>
        }
      />

      {clients.length > 0 ? (
        <div className="report-table">
          <table>
            <thead>
              <tr>
                <th>Client</th>
                <th>Reports</th>
                <th>Published</th>
                <th>Latest report</th>
                <th aria-label="Actions" />
              </tr>
            </thead>
            <tbody>
              {clients.map((client) => (
                <tr className="report-table__row" key={client.name}>
                  <td>
                    <Link
                      className="report-table__client"
                      href={reportPath(client.lastReport)}
                    >
                      {client.name}
                    </Link>
                  </td>
                  <td className="report-table__period">{client.reportCount}</td>
                  <td className="report-table__period">
                    {client.publishedCount}
                  </td>
                  <td className="report-table__title">
                    {client.lastReport?.title ?? "No reports yet"}
                  </td>
                  <td className="report-table__actions">
                    <Link
                      className="button button--secondary"
                      href={newReportPath(client.name)}
                    >
                      New report
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="panel">
          <EmptyState
            title="No clients yet"
            body="Clients appear here after you create reports for them."
            action={<Button href="/reports/new">Create first report</Button>}
          />
        </div>
      )}
    </AppShell>
  );
}
