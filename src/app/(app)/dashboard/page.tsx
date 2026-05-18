import type { Metadata } from "next";
import { AppShell } from "@/components/ui/AppShell";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { EntitlementBanner } from "@/components/ui/EntitlementBanner";
import { ReportsBrowser } from "@/components/ui/ReportsBrowser";
import { DEMO_REPORTS } from "@/features/reports/demo-data";
import { DEMO_ENTITLEMENT } from "@/features/billing/entitlement";
import { BRAND } from "@/lib/brand";

export const metadata: Metadata = {
  title: `Reports — ${BRAND.name}`,
};

export default function DashboardPage() {
  return (
    <AppShell active="reports">
      <EntitlementBanner entitlement={DEMO_ENTITLEMENT} />
      <PageHeader
        title="Reports"
        subtitle="Monthly client value reports across your workspace."
        action={
          <Button href="/reports/new" size="lg">
            New report
          </Button>
        }
      />
      <ReportsBrowser reports={DEMO_REPORTS} />
    </AppShell>
  );
}
