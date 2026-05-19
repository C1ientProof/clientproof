import { describe, expect, it } from "vitest";
import { clientPayloadSchema } from "./persistence";

describe("client payload", () => {
  it("normalizes optional client fields", () => {
    expect(
      clientPayloadSchema.parse({
        name: "  Acme Manufacturing  ",
        contactName: "  Priya Shah  ",
        contactEmail: "  priya@example.com  ",
        industry: "",
      }),
    ).toEqual({
      name: "Acme Manufacturing",
      contactName: "Priya Shah",
      contactEmail: "priya@example.com",
      industry: undefined,
    });
  });

  it("requires a valid email when one is provided", () => {
    const parsed = clientPayloadSchema.safeParse({
      name: "Acme Manufacturing",
      contactEmail: "not an email",
    });

    expect(parsed.success).toBe(false);
  });
});
