import type { Metadata } from "next";
import { AppShell } from "@/components/ui/AppShell";
import { Button } from "@/components/ui/Button";
import { ClientManager } from "@/components/ui/ClientManager";
import { PageHeader } from "@/components/ui/PageHeader";
import { getWorkspaceEntitlement } from "@/features/billing/repository";
import { getWorkspaceClients } from "@/features/clients/repository";
import { BRAND } from "@/lib/brand";

export const metadata: Metadata = {
  title: `Clients — ${BRAND.name}`,
};

export default async function ClientsPage() {
  const { clients, workspace } = await getWorkspaceClients();
  const reportsUsed = clients.reduce((sum, client) => sum + client.reportCount, 0);
  const entitlement = await getWorkspaceEntitlement(workspace.id, reportsUsed);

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

      <ClientManager clients={clients} />
    </AppShell>
  );
}
