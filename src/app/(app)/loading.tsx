import { AppShell } from "@/components/ui/AppShell";
import { SkeletonText } from "@/components/ui/SkeletonText";

export default function AppLoading() {
  return (
    <AppShell active="reports">
      <div className="route-loading">
        <SkeletonText lines={2} />
        <div className="panel" style={{ padding: "var(--space-6)" }}>
          <SkeletonText lines={6} />
        </div>
      </div>
    </AppShell>
  );
}
