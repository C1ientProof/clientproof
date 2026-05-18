import type { Report } from "./types";
import { BRAND } from "@/lib/brand";

/**
 * Single source of demo content. There is no live Supabase connection in this
 * build, so every surface reads from here. Ids and tokens are fixed so the
 * handoff verification URLs resolve:
 *   - editor:  /reports/demo-report
 *   - public:  /r/demo-qbr-flow-report
 */

const acmeSections = [
  {
    id: "executive-summary",
    label: "Section 01",
    heading: "Executive summary",
    body: "April was a stabilization month for Acme Manufacturing. The recurring workstation failures on the Lincoln Avenue floor were traced to a failing network switch and resolved permanently, ending a pattern that had generated support tickets since February.\n\nYour team also contained two phishing attempts targeting finance staff before any credentials were exposed, and completed the firewall refresh ahead of the licensing renewal. Overall service load is trending down as underlying issues are closed rather than re-opened.",
  },
  {
    id: "activity-snapshot",
    label: "Section 02",
    heading: "Service activity snapshot",
    body: "We closed 142 tickets across the month, with median response time holding under 22 minutes during business hours. Hardware and connectivity issues made up the largest category, followed by account and access requests.\n\nNo tickets aged past the 5-day mark, and the recurring-issue rate fell to 6% from 14% in March as root-cause fixes landed.",
  },
  {
    id: "value-delivered",
    label: "Section 03",
    heading: "Client impact and value delivered",
    body: "Resolving the switch fault removed an estimated 18 hours of lost production time per month for the floor team. The firewall refresh was completed during a planned window with zero unplanned downtime.\n\nAccount provisioning for the three new finance hires was completed same-day, so onboarding was not delayed by IT.",
  },
  {
    id: "risks-reduced",
    label: "Section 04",
    heading: "Risks reduced or prevented",
    body: "Nine risk items were closed this month. The most significant were the unpatched perimeter firewall, two finance workstations missing endpoint protection, and an unmonitored backup job for the ERP database that had not completed successfully since March.\n\nAll three are now resolved and verified, and the ERP backup is on active monitoring with alerting.",
  },
  {
    id: "security-notes",
    label: "Section 05",
    heading: "Security and operational notes",
    body: "Two phishing attempts were reported by finance staff and contained before any action was taken. Both used spoofed vendor invoices; the sending domains have been blocked and the patterns added to mail filtering.\n\nWe recommend a short refresher on invoice-fraud red flags for the finance team, as that group remains the most targeted.",
  },
  {
    id: "next-actions",
    label: "Section 06",
    heading: "Recommended next actions",
    body: "Approve endpoint policy hardening for finance users before the June audit window. This tightens local admin rights and removes a class of risk that audit will otherwise flag.\n\nWe also recommend scheduling the annual disaster-recovery test for Q3 while the ERP backup monitoring is fresh.",
  },
  {
    id: "appendix",
    label: "Section 07",
    heading: "Appendix metrics",
    body: "Tickets closed: 142. Risks prevented: 9. Estimated production hours saved: 18. Security incidents contained: 2. Median business-hours response: 21 minutes. Recurring-issue rate: 6%.",
  },
];

const acmeMetrics = [
  { label: "Tickets closed", value: "142", hint: "vs 138 in March" },
  { label: "Risks prevented", value: "9", hint: "all verified closed" },
  { label: "Hours saved", value: "18 hrs", hint: "production time recovered" },
  { label: "Security incidents", value: "2", hint: "phishing, contained" },
];

export const DEMO_REPORTS: Report[] = [
  {
    id: "demo-report",
    client: "Acme Manufacturing",
    title: "April 2026 value report",
    period: "April 2026",
    status: "published",
    updatedAt: "2026-05-04",
    publishedAt: "2026-05-04",
    token: BRAND.demoReportToken,
    metrics: acmeMetrics,
    sections: acmeSections,
  },
  {
    id: "northwind-march",
    client: "Northwind Logistics",
    title: "March 2026 value report",
    period: "March 2026",
    status: "generated",
    updatedAt: "2026-05-12",
    metrics: [
      { label: "Tickets closed", value: "98" },
      { label: "Risks prevented", value: "5" },
      { label: "Hours saved", value: "11 hrs" },
      { label: "Security incidents", value: "0" },
    ],
    sections: acmeSections.map((section) => ({
      ...section,
      body: "Draft content generated from March activity. Review and edit before publishing.",
    })),
  },
  {
    id: "harborview-april",
    client: "Harborview Dental Group",
    title: "April 2026 value report",
    period: "April 2026",
    status: "draft",
    updatedAt: "2026-05-15",
    metrics: [
      { label: "Tickets closed", value: "—" },
      { label: "Risks prevented", value: "—" },
      { label: "Hours saved", value: "—" },
      { label: "Security incidents", value: "—" },
    ],
    sections: acmeSections.map((section) => ({ ...section, body: "" })),
  },
  {
    id: "acme-q1",
    client: "Acme Manufacturing",
    title: "Q1 2026 summary report",
    period: "Q1 2026",
    status: "archived",
    updatedAt: "2026-04-02",
    metrics: acmeMetrics,
    sections: acmeSections,
  },
];

export function getReportById(id: string): Report | undefined {
  return DEMO_REPORTS.find((report) => report.id === id);
}

export function getPublishedReportByToken(token: string): Report | undefined {
  return DEMO_REPORTS.find(
    (report) => report.status === "published" && report.token === token,
  );
}

export const DEMO_WORKSPACE = {
  name: "Brightline IT",
  ownerName: "Tom Benson",
  ownerEmail: "tom@brightline-it.com",
};
