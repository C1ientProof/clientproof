import { describe, expect, it } from "vitest";
import { mapReportRowToReport } from "./repository";

describe("report repository mapping", () => {
  it("maps Supabase report rows to the UI report shape", () => {
    const report = mapReportRowToReport({
      id: "report-1",
      title: "April value report",
      status: "published",
      share_token: "public-token",
      published_at: "2026-05-04T12:00:00.000Z",
      updated_at: "2026-05-05T12:00:00.000Z",
      period_start: "2026-04-01",
      period_end: "2026-04-30",
      clients: { name: "Acme Manufacturing" },
      report_inputs: {
        metrics: {
          metrics: [
            { label: "Tickets closed", value: "142", hint: "vs 138" },
          ],
        },
      },
      report_sections: [
        {
          id: "section-2",
          section_key: "next-actions",
          heading: "Next actions",
          body: "Approve endpoint hardening.",
          sort_order: 2,
        },
        {
          id: "section-1",
          section_key: "executive-summary",
          heading: "Executive summary",
          body: "April was stable.",
          sort_order: 1,
        },
      ],
    });

    expect(report).toEqual({
      id: "report-1",
      client: "Acme Manufacturing",
      title: "April value report",
      period: "April 2026",
      status: "published",
      updatedAt: "2026-05-05",
      publishedAt: "2026-05-04",
      token: "public-token",
      metrics: [{ label: "Tickets closed", value: "142", hint: "vs 138" }],
      sections: [
        {
          id: "executive-summary",
          label: "Section 01",
          heading: "Executive summary",
          body: "April was stable.",
        },
        {
          id: "next-actions",
          label: "Section 02",
          heading: "Next actions",
          body: "Approve endpoint hardening.",
        },
      ],
    });
  });
});
