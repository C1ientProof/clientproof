import type { Metadata } from "next";
import { AppShell } from "@/components/ui/AppShell";
import { EmptyState } from "@/components/ui/EmptyState";
import { Button } from "@/components/ui/Button";
import { ReportEditor } from "@/components/ui/ReportEditor";
import { getReportById } from "@/features/reports/demo-data";
import { BRAND } from "@/lib/brand";

type ReportEditorPageProps = {
  params: Promise<{ reportId: string }>;
};

export async function generateMetadata({
  params,
}: ReportEditorPageProps): Promise<Metadata> {
  const { reportId } = await params;
  const report = getReportById(reportId);
  return {
    title: report
      ? `${report.title} — ${BRAND.name}`
      : `Report not found — ${BRAND.name}`,
  };
}

export default async function ReportEditorPage({ params }: ReportEditorPageProps) {
  const { reportId } = await params;
  const report = getReportById(reportId);

  if (!report) {
    return (
      <AppShell active="reports">
        <div className="panel">
          <EmptyState
            title="Report not found"
            body="This report does not exist in the demo workspace."
            action={<Button href="/dashboard">Back to reports</Button>}
          />
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell active="reports">
      <ReportEditor report={report} />
    </AppShell>
  );
}
