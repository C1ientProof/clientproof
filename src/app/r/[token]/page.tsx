import Link from "next/link";
import type { Metadata } from "next";
import { ReportDocument } from "@/components/ui/ReportDocument";
import { PrintButton } from "@/components/ui/PrintButton";
import { getPublishedReportByToken } from "@/features/reports/demo-data";
import { BRAND } from "@/lib/brand";

type PublicReportPageProps = {
  params: Promise<{ token: string }>;
};

export async function generateMetadata({
  params,
}: PublicReportPageProps): Promise<Metadata> {
  const { token } = await params;
  const report = getPublishedReportByToken(token);
  return {
    title: report
      ? `${report.client} — ${report.title}`
      : `Report unavailable — ${BRAND.name}`,
  };
}

export default async function PublicReportPage({ params }: PublicReportPageProps) {
  const { token } = await params;
  const report = getPublishedReportByToken(token);

  if (!report) {
    return (
      <main className="public-report">
        <div className="report-missing">
          <h1>This report is not available.</h1>
          <p>The link may be incorrect, expired, or the report is unpublished.</p>
        </div>
      </main>
    );
  }

  return (
    <main className="public-report">
      <header className="public-report__header">
        <Link className="brand" href="/" aria-label={`${BRAND.name} home`}>
          <span className="brand-mark">{BRAND.mark}</span>
          <span>{BRAND.name}</span>
        </Link>
        <PrintButton />
      </header>

      <ReportDocument report={report} />

      <footer className="public-report__footer">
        Powered by{" "}
        <Link href="/">{BRAND.name}</Link>
      </footer>
    </main>
  );
}
