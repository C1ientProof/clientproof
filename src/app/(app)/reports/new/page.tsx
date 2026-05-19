import type { Metadata } from "next";
import { ReportBuilder } from "@/components/ui/ReportBuilder";
import { getWorkspaceEntitlement } from "@/features/billing/repository";
import { getWorkspaceReports } from "@/features/reports/repository";
import { BRAND } from "@/lib/brand";

export const metadata: Metadata = {
  title: `New report — ${BRAND.name}`,
};

type NewReportPageProps = {
  searchParams: Promise<{ client?: string }>;
};

export default async function NewReportPage({ searchParams }: NewReportPageProps) {
  const { client } = await searchParams;
  const { reports, workspace } = await getWorkspaceReports();
  const entitlement = await getWorkspaceEntitlement(workspace.id, reports.length);

  return (
    <ReportBuilder
      entitlement={entitlement}
      initialClient={client}
      workspace={workspace}
    />
  );
}
