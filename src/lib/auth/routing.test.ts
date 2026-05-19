import { describe, expect, it } from "vitest";
import {
  getSafeRedirectPath,
  isAuthPath,
  isProtectedAppPath,
  loginRedirectUrl,
} from "./routing";

describe("auth routing", () => {
  it("protects app workspace routes only", () => {
    expect(isProtectedAppPath("/dashboard")).toBe(true);
    expect(isProtectedAppPath("/dashboard/settings")).toBe(true);
    expect(isProtectedAppPath("/reports/new")).toBe(true);
    expect(isProtectedAppPath("/reports/demo-report")).toBe(true);
    expect(isProtectedAppPath("/clients")).toBe(true);

    expect(isProtectedAppPath("/")).toBe(false);
    expect(isProtectedAppPath("/login")).toBe(false);
    expect(isProtectedAppPath("/signup")).toBe(false);
    expect(isProtectedAppPath("/r/demo-qbr-flow-report")).toBe(false);
    expect(isProtectedAppPath("/api/stripe/webhook")).toBe(false);
  });

  it("recognizes auth entry routes", () => {
    expect(isAuthPath("/login")).toBe(true);
    expect(isAuthPath("/signup")).toBe(true);
    expect(isAuthPath("/login/help")).toBe(false);
    expect(isAuthPath("/dashboard")).toBe(false);
  });

  it("builds login redirects that preserve the requested app path", () => {
    const url = loginRedirectUrl(new URL("https://qbrflow.com/reports/new?client=brightline"));

    expect(url.pathname).toBe("/login");
    expect(url.searchParams.get("next")).toBe("/reports/new?client=brightline");
  });

  it("sanitizes post-auth redirect destinations", () => {
    expect(getSafeRedirectPath("/reports/new?client=brightline")).toBe(
      "/reports/new?client=brightline",
    );
    expect(getSafeRedirectPath("https://evil.example")).toBe("/dashboard");
    expect(getSafeRedirectPath("//evil.example/path")).toBe("/dashboard");
    expect(getSafeRedirectPath("/login")).toBe("/dashboard");
    expect(getSafeRedirectPath("/signup")).toBe("/dashboard");
  });
});
