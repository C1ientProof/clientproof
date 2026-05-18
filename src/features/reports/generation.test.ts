import { describe, expect, it } from "vitest";
import { createFallbackReportSections, reportGenerationInputSchema } from "./generation";

describe("report generation fallback", () => {
  it("creates a complete editable report from service activity", () => {
    const input = reportGenerationInputSchema.parse({
      client: "Acme Manufacturing",
      month: "3",
      year: "2026",
      tickets: "142",
      risks: "9",
      hours: "18",
      incidents: "2",
      summary: "Recurring workstation failures were traced to a bad switch.",
      wins: "Firewall refresh completed with no downtime.",
      nextAction: "Approve endpoint hardening for finance users.",
    });

    const sections = createFallbackReportSections(input);

    expect(sections).toHaveLength(7);
    expect(sections[0]).toMatchObject({
      id: "executive-summary",
      heading: "Executive summary",
    });
    expect(sections[0].body).toContain("Acme Manufacturing");
    expect(sections[1].body).toContain("142");
    expect(sections[5].body).toContain("Approve endpoint hardening");
  });
});
