import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { AuthFormSkeleton, AuthShell } from "@/components/auth/auth-shell";
import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";
import { ROUTES } from "@/constants/app";
import { getCurrentUser } from "@/features/auth/queries";

export const metadata: Metadata = {
  title: "Lupa kata sandi",
};

async function ForgotPasswordSection({
  searchParams,
}: {
  searchParams: PageProps<"/forgot-password">["searchParams"];
}) {
  const [user, params] = await Promise.all([getCurrentUser(), searchParams]);

  if (user) {
    redirect(ROUTES.home);
  }

  const notice =
    params.error === "invalid"
      ? "Tautan reset tidak valid atau sudah kedaluwarsa. Minta tautan baru."
      : undefined;

  return <ForgotPasswordForm notice={notice} />;
}

export default function ForgotPasswordPage({
  searchParams,
}: PageProps<"/forgot-password">) {
  return (
    <AuthShell
      title="Lupa kata sandi?"
      description="Masukkan email akunmu untuk menerima tautan reset kata sandi."
    >
      <Suspense fallback={<AuthFormSkeleton />}>
        <ForgotPasswordSection searchParams={searchParams} />
      </Suspense>
    </AuthShell>
  );
}
