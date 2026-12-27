"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { ROUTES } from "@/constants/app";
import { readSupabaseEnv } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";
import {
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
  type ForgotPasswordInput,
  type LoginInput,
  type RegisterInput,
  type ResetPasswordInput,
} from "@/lib/validations/auth";
import type { ActionResult } from "@/types";

import type { RegisterResult } from "./types";

const MESSAGES = {
  config: "Supabase belum dikonfigurasi. Hubungi pengelola aplikasi.",
  generic: "Terjadi kesalahan. Coba lagi.",
  invalidCredentials: "Email atau kata sandi salah.",
  emailNotConfirmed:
    "Email belum diverifikasi. Cek kotak masuk email kamu terlebih dahulu.",
  emailTaken: "Email sudah terdaftar. Gunakan email lain atau langsung masuk.",
  weakPassword: "Kata sandi terlalu lemah. Gunakan kombinasi yang lebih kuat.",
  rateLimited: "Terlalu banyak percobaan. Coba lagi beberapa saat lagi.",
  invalidInput: "Data yang dikirim tidak valid.",
  resetRequest:
    "Permintaan reset belum bisa diproses. Coba lagi beberapa saat lagi.",
  sessionExpired:
    "Sesi reset sudah berakhir atau tidak valid. Minta tautan reset baru.",
} as const;

function mapAuthError(error: {
  code?: string;
  message: string;
  status?: number;
}) {
  const code = error.code ?? "";
  const message = error.message.toLowerCase();

  if (error.status === 429 || code === "over_request_rate_limit") {
    return MESSAGES.rateLimited;
  }

  if (code === "user_already_exists" || code === "email_exists") {
    return MESSAGES.emailTaken;
  }

  if (
    message.includes("already registered") ||
    message.includes("already been registered")
  ) {
    return MESSAGES.emailTaken;
  }

  if (
    code === "invalid_credentials" ||
    message.includes("invalid login credentials")
  ) {
    return MESSAGES.invalidCredentials;
  }

  if (
    code === "email_not_confirmed" ||
    message.includes("email not confirmed")
  ) {
    return MESSAGES.emailNotConfirmed;
  }

  if (code === "weak_password" || message.includes("password is too weak")) {
    return MESSAGES.weakPassword;
  }

  return MESSAGES.generic;
}

async function getRequestOrigin(): Promise<string | null> {
  const requestHeaders = await headers();
  const origin = requestHeaders.get("origin");

  if (origin) {
    return origin;
  }

  const host =
    requestHeaders.get("x-forwarded-host") ?? requestHeaders.get("host");
  if (!host) {
    return null;
  }

  const protocol =
    requestHeaders.get("x-forwarded-proto") ??
    (host.startsWith("localhost") ? "http" : "https");

  return `${protocol}://${host}`;
}

export async function registerAction(
  input: RegisterInput,
): Promise<ActionResult<RegisterResult>> {
  const parsed = registerSchema.safeParse(input);

  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? MESSAGES.invalidInput,
    };
  }

  if (!readSupabaseEnv()) {
    return { ok: false, error: MESSAGES.config };
  }

  try {
    const supabase = await createClient();
    const origin = await getRequestOrigin();

    const { data, error } = await supabase.auth.signUp({
      email: parsed.data.email,
      password: parsed.data.password,
      options: {
        data: { full_name: parsed.data.fullName },
        emailRedirectTo: origin ? `${origin}/auth/callback` : undefined,
      },
    });

    if (error) {
      return { ok: false, error: mapAuthError(error) };
    }

    // With email confirmation enabled Supabase obfuscates existing accounts
    // as a user with no identities instead of returning an error.
    if (data.user && data.user.identities?.length === 0) {
      return { ok: false, error: MESSAGES.emailTaken };
    }

    revalidatePath("/", "layout");

    return {
      ok: true,
      data: { requiresEmailConfirmation: !data.session },
    };
  } catch {
    return { ok: false, error: MESSAGES.generic };
  }
}

export async function loginAction(input: LoginInput): Promise<ActionResult> {
  const parsed = loginSchema.safeParse(input);

  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? MESSAGES.invalidInput,
    };
  }

  if (!readSupabaseEnv()) {
    return { ok: false, error: MESSAGES.config };
  }

  try {
    const supabase = await createClient();

    const { error } = await supabase.auth.signInWithPassword({
      email: parsed.data.email,
      password: parsed.data.password,
    });

    if (error) {
      return { ok: false, error: mapAuthError(error) };
    }

    revalidatePath("/", "layout");

    return { ok: true, data: undefined };
  } catch {
    return { ok: false, error: MESSAGES.generic };
  }
}

export async function requestPasswordResetAction(
  input: ForgotPasswordInput,
): Promise<ActionResult> {
  const parsed = forgotPasswordSchema.safeParse(input);

  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? MESSAGES.invalidInput,
    };
  }

  if (!readSupabaseEnv()) {
    return { ok: false, error: MESSAGES.config };
  }

  try {
    const supabase = await createClient();
    const origin = await getRequestOrigin();
    const { error } = await supabase.auth.resetPasswordForEmail(
      parsed.data.email,
      {
        redirectTo: origin
          ? `${origin}/auth/callback?next=${encodeURIComponent(ROUTES.resetPassword)}`
          : undefined,
      },
    );

    if (error) {
      if (error.status === 429 || error.code === "over_request_rate_limit") {
        return { ok: false, error: MESSAGES.rateLimited };
      }

      // Do not reveal whether an account exists. Unknown-email errors still
      // return the same success response as a sent reset email.
      if (error.status === 404 || error.code === "user_not_found") {
        return { ok: true, data: undefined };
      }

      return { ok: false, error: MESSAGES.resetRequest };
    }

    return { ok: true, data: undefined };
  } catch {
    return { ok: false, error: MESSAGES.resetRequest };
  }
}

export async function updatePasswordAction(
  input: ResetPasswordInput,
): Promise<ActionResult> {
  const parsed = resetPasswordSchema.safeParse(input);

  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? MESSAGES.invalidInput,
    };
  }

  if (!readSupabaseEnv()) {
    return { ok: false, error: MESSAGES.config };
  }

  try {
    const supabase = await createClient();
    const { data, error: claimsError } = await supabase.auth.getClaims();

    if (claimsError || !data?.claims?.sub) {
      return { ok: false, error: MESSAGES.sessionExpired };
    }

    const { error } = await supabase.auth.updateUser({
      password: parsed.data.password,
    });

    if (error) {
      const code = error.code ?? "";
      const message = error.message.toLowerCase();

      if (error.status === 429 || code === "over_request_rate_limit") {
        return { ok: false, error: MESSAGES.rateLimited };
      }

      if (
        code === "weak_password" ||
        message.includes("password is too weak")
      ) {
        return { ok: false, error: MESSAGES.weakPassword };
      }

      if (
        error.status === 401 ||
        error.status === 403 ||
        code === "session_not_found" ||
        code === "refresh_token_not_found" ||
        message.includes("session") ||
        message.includes("jwt")
      ) {
        return { ok: false, error: MESSAGES.sessionExpired };
      }

      return { ok: false, error: MESSAGES.generic };
    }

    // Revoke every session after a password change so stolen sessions die.
    // Never fail the action after the password was already updated.
    try {
      const { error: signOutError } = await supabase.auth.signOut({
        scope: "global",
      });
      if (signOutError) {
        await supabase.auth.signOut({ scope: "local" });
      }
    } catch {
      await supabase.auth.signOut({ scope: "local" }).catch(() => undefined);
    }

    revalidatePath("/", "layout");

    return { ok: true, data: undefined };
  } catch {
    return { ok: false, error: MESSAGES.generic };
  }
}

export async function logoutAction(): Promise<void> {
  if (readSupabaseEnv()) {
    try {
      const supabase = await createClient();
      // Local scope clears this browser's cookies even if token revocation fails.
      await supabase.auth.signOut({ scope: "local" });
    } catch {
      // Redirecting home still drops the user from server-rendered private UI;
      // expired cookies are ignored by getClaims().
    }
  }

  revalidatePath("/", "layout");
  redirect(ROUTES.home);
}
