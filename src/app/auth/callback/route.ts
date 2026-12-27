import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";

import { ROUTES } from "@/constants/app";
import { readSupabaseEnv } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

function getSafeNextPath(value: string | null): string {
  if (
    !value ||
    !value.startsWith("/") ||
    value.startsWith("//") ||
    value.includes("\\")
  ) {
    return ROUTES.home;
  }

  return value;
}

/**
 * Handles email verification links. Supports the PKCE `code` returned by the
 * default Supabase email template and the `token_hash` + `type` parameters for
 * custom templates. The `next` parameter accepts relative paths only.
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const next = getSafeNextPath(searchParams.get("next"));
  const type = searchParams.get("type") as EmailOtpType | null;
  const isRecovery = next === ROUTES.resetPassword || type === "recovery";

  const failureUrl = new URL(
    isRecovery ? ROUTES.forgotPassword : ROUTES.login,
    origin,
  );
  failureUrl.searchParams.set("error", isRecovery ? "invalid" : "verification");

  if (!readSupabaseEnv()) {
    return NextResponse.redirect(failureUrl);
  }

  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");

  if (!code && !(tokenHash && type)) {
    return NextResponse.redirect(failureUrl);
  }

  try {
    const supabase = await createClient();
    const { error } = code
      ? await supabase.auth.exchangeCodeForSession(code)
      : await supabase.auth.verifyOtp({
          token_hash: tokenHash ?? "",
          type: type ?? "signup",
        });

    if (error) {
      return NextResponse.redirect(failureUrl);
    }

    return NextResponse.redirect(new URL(next, origin));
  } catch {
    return NextResponse.redirect(failureUrl);
  }
}
