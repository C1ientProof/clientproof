"use client";

import { createBrowserClient } from "@supabase/ssr";
import { getRequiredEnv } from "@/lib/env";

export function createSupabaseBrowserClient() {
  return createBrowserClient(
    getRequiredEnv(process.env, "NEXT_PUBLIC_SUPABASE_URL"),
    getRequiredEnv(process.env, "NEXT_PUBLIC_SUPABASE_ANON_KEY"),
  );
}
