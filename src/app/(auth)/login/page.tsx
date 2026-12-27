import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { AuthFormSkeleton, AuthShell } from "@/components/auth/auth-shell";
import { LoginForm } from "@/components/auth/login-form";
import { ROUTES } from "@/constants/app";
import { getCurrentUser } from "@/features/auth/queries";

export const metadata: Metadata = {
  title: "Masuk",
};

async function LoginSection({
  searchParams,
}: {
  searchParams: PageProps<"/login">["searchParams"];
}) {
  const [user, params] = await Promise.all([getCurrentUser(), searchParams]);

  if (user) {
    redirect(ROUTES.home);
  }

  const notice =
    params.error === "verification"
      ? "Tautan verifikasi tidak valid atau sudah kedaluwarsa. Coba masuk, atau daftar ulang bila perlu."
      : params.notice === "password-updated"
        ? "Kata sandi berhasil diperbarui. Silakan masuk dengan kata sandi baru."
        : undefined;

  return <LoginForm notice={notice} />;
}

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <AuthShell
      title="Selamat datang kembali."
      description="Masuk untuk mengunggah foto dan mengelola koleksimu."
    >
      <Suspense fallback={<AuthFormSkeleton />}>
        <LoginSection searchParams={searchParams} />
      </Suspense>
    </AuthShell>
  );
}
