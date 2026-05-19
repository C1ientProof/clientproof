import { describe, expect, it } from "vitest";
import { reportUpdatePayloadSchema } from "./persistence";

describe("report persistence payload", () => {
  it("normalizes editable report payloads", () => {
    const parsed = reportUpdatePayloadSchema.parse({
      title: "  April value report  ",
      sections: [
        {
          id: "executive-summary",
          heading: "  Executive summary  ",
          body: "  Service was stable.  ",
        },
      ],
    });

    expect(parsed).toEqual({
      title: "April value report",
      sections: [
        {
          id: "executive-summary",
          heading: "Executive summary",
          body: "Service was stable.",
        },
      ],
    });
  });

  it("rejects duplicate section ids", () => {
    const parsed = reportUpdatePayloadSchema.safeParse({
      title: "April value report",
      sections: [
        { id: "summary", heading: "Summary", body: "One" },
        { id: "summary", heading: "Summary again", body: "Two" },
      ],
    });

    expect(parsed.success).toBe(false);
  });
});
