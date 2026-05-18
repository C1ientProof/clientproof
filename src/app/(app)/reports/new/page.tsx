import type { Metadata } from "next";
import { ReportBuilder } from "@/components/ui/ReportBuilder";
import { BRAND } from "@/lib/brand";

export const metadata: Metadata = {
  title: `New report — ${BRAND.name}`,
};

export default function NewReportPage() {
  return <ReportBuilder />;
}
