import type { Metadata } from "next";
import { AppShell } from "@/components/ui/AppShell";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { EntitlementBanner } from "@/components/ui/EntitlementBanner";
import { ReportsBrowser } from "@/components/ui/ReportsBrowser";
import { getWorkspaceEntitlement } from "@/features/billing/repository";
import { getWorkspaceReports } from "@/features/reports/repository";
import { BRAND } from "@/lib/brand";

export const metadata: Metadata = {
  title: `Reports — ${BRAND.name}`,
};

export default async function DashboardPage() {
  const { reports, workspace } = await getWorkspaceReports();
  const entitlement = await getWorkspaceEntitlement(workspace.id, reports.length);

  return (
    <AppShell active="reports" entitlement={entitlement} workspace={workspace}>
      <EntitlementBanner entitlement={entitlement} />
      <PageHeader
        title="Reports"
        subtitle="Monthly client value reports across your workspace."
        action={
          <Button href="/reports/new" size="lg">
            New report
          </Button>
        }
      />
      <ReportsBrowser reports={reports} />
    </AppShell>
  );
}
