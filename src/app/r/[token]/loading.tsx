import { SkeletonText } from "@/components/ui/SkeletonText";

export default function PublicReportLoading() {
  return (
    <main className="public-report">
      <div className="report-doc">
        <SkeletonText lines={2} />
        <div style={{ height: "var(--space-6)" }} />
        <SkeletonText lines={7} />
      </div>
    </main>
  );
}
