import { z } from "zod";
import type { ReportMetric, ReportSection } from "./types";

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export const reportGenerationInputSchema = z.object({
  client: z.string().trim().min(2, "Client name is required."),
  month: z.string().regex(/^(0|1|2|3|4|5|6|7|8|9|10|11)$/),
  year: z.string().regex(/^20\d{2}$/),
  tickets: z.string().trim().optional().default(""),
  risks: z.string().trim().optional().default(""),
  hours: z.string().trim().optional().default(""),
  incidents: z.string().trim().optional().default(""),
  summary: z.string().trim().optional().default(""),
  wins: z.string().trim().optional().default(""),
  nextAction: z.string().trim().optional().default(""),
});

export type ReportGenerationInput = z.infer<typeof reportGenerationInputSchema>;

function valueOrDash(value: string) {
  return value.trim().length > 0 ? value.trim() : "not provided";
}

export function periodLabel(input: ReportGenerationInput) {
  return `${MONTHS[Number(input.month)]} ${input.year}`;
}

export function periodDates(input: ReportGenerationInput) {
  const monthIndex = Number(input.month);
  const year = Number(input.year);
  const start = new Date(Date.UTC(year, monthIndex, 1));
  const end = new Date(Date.UTC(year, monthIndex + 1, 0));

  return {
    periodStart: start.toISOString().slice(0, 10),
    periodEnd: end.toISOString().slice(0, 10),
  };
}

export function metricsFromGenerationInput(
  input: ReportGenerationInput,
): ReportMetric[] {
  return [
    { label: "Tickets closed", value: input.tickets || "-" },
    { label: "Risks prevented", value: input.risks || "-" },
    {
      label: "Hours saved",
      value: input.hours ? `${input.hours} hrs` : "-",
    },
    { label: "Security incidents", value: input.incidents || "-" },
  ];
}

export function createFallbackReportSections(
  input: ReportGenerationInput,
): ReportSection[] {
  const period = periodLabel(input);
  const tickets = valueOrDash(input.tickets);
  const risks = valueOrDash(input.risks);
  const hours = valueOrDash(input.hours);
  const incidents = valueOrDash(input.incidents);
  const summary =
    input.summary ||
    "Service activity was reviewed and converted into client-facing business context.";
  const wins =
    input.wins ||
    "The most important operational wins are ready for review before sharing.";
  const nextAction =
    input.nextAction ||
    "Review priorities with the client and confirm the next operational improvement.";

  return [
    {
      id: "executive-summary",
      label: "Section 01",
      heading: "Executive summary",
      body: `${period} was reviewed for ${input.client}. ${summary}\n\nThe report below translates support activity into outcomes the client can understand without reading ticket logs.`,
    },
    {
      id: "activity-snapshot",
      label: "Section 02",
      heading: "Service activity snapshot",
      body: `The team closed ${tickets} tickets during ${period}. Security incidents logged: ${incidents}. These numbers should be checked against the source export before publishing.\n\nRecurring items and aging issues should be called out in the editor if they need client attention.`,
    },
    {
      id: "value-delivered",
      label: "Section 03",
      heading: "Client impact and value delivered",
      body: `${wins}\n\nEstimated productivity impact is ${hours} hours saved or protected. Use this section to connect service work to business continuity, staff productivity, and client confidence.`,
    },
    {
      id: "risks-reduced",
      label: "Section 04",
      heading: "Risks reduced or prevented",
      body: `${risks} risk items were reduced, prevented, or closed in ${period}. Confirm which items were security, backup, compliance, access, or reliability related before sending the report.\n\nThe strongest QBRs name the risk, explain the business exposure, and show what changed.`,
    },
    {
      id: "security-notes",
      label: "Section 05",
      heading: "Security and operational notes",
      body: `${incidents} security incidents were recorded for this period. Add plain-language detail about what happened, what was contained, and what the client needs to know.\n\nAvoid alarmist language; focus on verified facts, prevention, and next controls.`,
    },
    {
      id: "next-actions",
      label: "Section 06",
      heading: "Recommended next actions",
      body: nextAction,
    },
    {
      id: "appendix",
      label: "Section 07",
      heading: "Appendix metrics",
      body: `Tickets closed: ${tickets}. Risks prevented: ${risks}. Estimated hours saved: ${hours}. Security incidents: ${incidents}.`,
    },
  ];
}
