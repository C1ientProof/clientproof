import { describe, expect, it } from "vitest";
import { BRAND } from "./brand";

describe("brand", () => {
  it("uses the approved QBR Flow identity", () => {
    expect(BRAND.name).toBe("QBR Flow");
    expect(BRAND.mark).toBe("QF");
    expect(BRAND.domain).toBe("qbrflow.com");
    expect(BRAND.demoReportToken).toBe("demo-qbr-flow-report");
  });
});
