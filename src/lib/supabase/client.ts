import { createBrowserClient } from "@supabase/ssr";

import { requireSupabaseEnv } from "./env";

/**
 * Supabase client for Client Components.
 * `createBrowserClient` keeps a single instance per browser tab.
 */
export function createClient() {
  const { url, publishableKey } = requireSupabaseEnv();

  return createBrowserClient(url, publishableKey);
}
