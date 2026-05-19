import type { Metadata } from "next";
import { AppShell } from "@/components/ui/AppShell";
import { EmptyState } from "@/components/ui/EmptyState";
import { Button } from "@/components/ui/Button";
import { ReportEditor } from "@/components/ui/ReportEditor";
import { getWorkspaceEntitlement } from "@/features/billing/repository";
import {
  getWorkspaceReportById,
  getWorkspaceReports,
} from "@/features/reports/repository";
import { BRAND } from "@/lib/brand";

type ReportEditorPageProps = {
  params: Promise<{ reportId: string }>;
};

export async function generateMetadata({
  params,
}: ReportEditorPageProps): Promise<Metadata> {
  const { reportId } = await params;
  const report = await getWorkspaceReportById(reportId);
  return {
    title: report
      ? `${report.title} — ${BRAND.name}`
      : `Report not found — ${BRAND.name}`,
  };
}

export default async function ReportEditorPage({ params }: ReportEditorPageProps) {
  const { reportId } = await params;
  const { reports, workspace } = await getWorkspaceReports();
  const entitlement = await getWorkspaceEntitlement(workspace.id, reports.length);
  const report = reports.find((candidate) => candidate.id === reportId);

  if (!report) {
    return (
      <AppShell active="reports" entitlement={entitlement} workspace={workspace}>
        <div className="panel">
          <EmptyState
            title="Report not found"
            body="This report does not exist in your workspace."
            action={<Button href="/dashboard">Back to reports</Button>}
          />
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell active="reports" entitlement={entitlement} workspace={workspace}>
      <ReportEditor report={report} />
    </AppShell>
  );
}
