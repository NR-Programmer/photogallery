import { io } from "next/cache";
import { redirect } from "next/navigation";
import { cache } from "react";

import { ROUTES } from "@/constants/app";
import { readSupabaseEnv } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

import type { AuthUser } from "./types";

/**
 * Reads the signed-in user from validated JWT claims and loads the public
 * profile name. Returns null when Supabase is not configured, the session is
 * missing/invalid, or the auth service is unreachable so pages can fail closed
 * to the guest view. Cached per request so header, page, and footer share one
 * lookup.
 */
export const getCurrentUser = cache(async (): Promise<AuthUser | null> => {
  // Suspends during prerendering so the static shell shows its Suspense
  // fallback instead of running Supabase's session clock at build time.
  await io();

  if (!readSupabaseEnv()) {
    return null;
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.getClaims();

    if (error || !data?.claims?.sub) {
      return null;
    }

    const claims = data.claims;
    const userId = claims.sub;
    const { data: profile } = await supabase
      .from("profiles")
      .select("full_name")
      .eq("id", userId)
      .maybeSingle<{ full_name: string }>();

    const metadataName = claims.user_metadata?.full_name;
    const fullName =
      profile?.full_name ??
      (typeof metadataName === "string" && metadataName.trim()
        ? metadataName.trim()
        : null) ??
      (claims.email ? claims.email.split("@")[0] : "Pengguna");

    return {
      id: userId,
      email: claims.email ?? "",
      fullName,
    };
  } catch {
    return null;
  }
});

/** Server-side guard for private pages and mutations. */
export async function requireUser(): Promise<AuthUser> {
  const user = await getCurrentUser();

  if (!user) {
    redirect(ROUTES.login);
  }

  return user;
}
