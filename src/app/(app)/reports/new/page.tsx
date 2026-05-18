import type { Metadata } from "next";
import { ReportBuilder } from "@/components/ui/ReportBuilder";
import { getWorkspaceReports } from "@/features/reports/repository";
import { BRAND } from "@/lib/brand";

export const metadata: Metadata = {
  title: `New report — ${BRAND.name}`,
};

export default async function NewReportPage() {
  const { workspace } = await getWorkspaceReports();
  return <ReportBuilder workspace={workspace} />;
}
