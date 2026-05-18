type EnvSource = NodeJS.ProcessEnv | Record<string, string | undefined>;

export function getRequiredEnv(source: EnvSource, key: string): string {
  const value = source[key];

  if (!value || value.trim().length === 0) {
    throw new Error(`Missing required environment variable: ${key}`);
  }

  return value;
}

export function getOptionalEnv(source: EnvSource, key: string): string | undefined {
  const value = source[key];
  return value && value.trim().length > 0 ? value : undefined;
}

export function getAppUrl() {
  return getOptionalEnv(process.env, "NEXT_PUBLIC_APP_URL") ?? "http://localhost:3000";
}
