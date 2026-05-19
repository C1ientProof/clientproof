import { describe, expect, it } from "vitest";
import { buildClientSummaries } from "./repository";
import type { Report } from "@/features/reports/types";

const reports: Report[] = [
  {
    id: "report-1",
    clientId: "client-1",
    client: "Acme Manufacturing",
    title: "April report",
    period: "April 2026",
    status: "published",
    updatedAt: "2026-05-04",
    metrics: [],
    sections: [],
  },
  {
    id: "report-2",
    clientId: "client-1",
    client: "Acme Manufacturing",
    title: "May report",
    period: "May 2026",
    status: "draft",
    updatedAt: "2026-05-12",
    metrics: [],
    sections: [],
  },
];

describe("buildClientSummaries", () => {
  it("summarizes report activity by client id", () => {
    expect(
      buildClientSummaries({
        rows: [
          {
            id: "client-1",
            name: "Acme Manufacturing",
            contact_email: "owner@example.com",
            updated_at: "2026-05-12",
          },
        ],
        reports,
      }),
    ).toEqual([
      {
        id: "client-1",
        name: "Acme Manufacturing",
        contactEmail: "owner@example.com",
        reportCount: 2,
        publishedCount: 1,
        updatedAt: "2026-05-12",
        lastReport: reports[1],
      },
    ]);
  });
});
