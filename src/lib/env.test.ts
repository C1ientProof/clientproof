import { describe, expect, it } from "vitest";
import { getOptionalEnv, getRequiredEnv } from "./env";

describe("env helpers", () => {
  it("returns a present env value", () => {
    expect(getRequiredEnv({ FOO: "bar" }, "FOO")).toBe("bar");
  });

  it("throws a clear error for a missing required value", () => {
    expect(() => getRequiredEnv({}, "FOO")).toThrow(
      "Missing required environment variable: FOO",
    );
  });

  it("returns undefined for blank optional values", () => {
    expect(getOptionalEnv({ FOO: "" }, "FOO")).toBeUndefined();
  });
});
