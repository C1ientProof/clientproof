const PROTECTED_PREFIXES = ["/dashboard", "/reports", "/clients"];
const AUTH_PATHS = new Set(["/login", "/signup"]);
const DEFAULT_AUTH_REDIRECT = "/dashboard";

function isPathOrChild(pathname: string, prefix: string) {
  return pathname === prefix || pathname.startsWith(`${prefix}/`);
}

export function isProtectedAppPath(pathname: string) {
  return PROTECTED_PREFIXES.some((prefix) => isPathOrChild(pathname, prefix));
}

export function isAuthPath(pathname: string) {
  return AUTH_PATHS.has(pathname);
}

export function getSafeRedirectPath(
  candidate: string | null | undefined,
  fallback = DEFAULT_AUTH_REDIRECT,
) {
  if (!candidate) {
    return fallback;
  }

  if (!candidate.startsWith("/") || candidate.startsWith("//")) {
    return fallback;
  }

  const parsed = new URL(candidate, "https://qbrflow.local");

  if (isAuthPath(parsed.pathname)) {
    return fallback;
  }

  return `${parsed.pathname}${parsed.search}${parsed.hash}`;
}

export function loginRedirectUrl(requestUrl: URL) {
  const redirectUrl = new URL("/login", requestUrl.origin);
  redirectUrl.searchParams.set(
    "next",
    `${requestUrl.pathname}${requestUrl.search}`,
  );
  return redirectUrl;
}
