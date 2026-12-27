import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { AuthFormSkeleton, AuthShell } from "@/components/auth/auth-shell";
import { ResetPasswordForm } from "@/components/auth/reset-password-form";
import { ROUTES } from "@/constants/app";
import { getCurrentUser } from "@/features/auth/queries";

export const metadata: Metadata = {
  title: "Reset kata sandi",
};

async function ResetPasswordSection() {
  const user = await getCurrentUser();

  if (!user) {
    redirect(`${ROUTES.forgotPassword}?error=invalid`);
  }

  return <ResetPasswordForm />;
}

export default function ResetPasswordPage() {
  return (
    <AuthShell
      title="Kata sandi baru."
      description="Atur ulang kata sandi akunmu, lalu masuk kembali."
    >
      <Suspense fallback={<AuthFormSkeleton />}>
        <ResetPasswordSection />
      </Suspense>
    </AuthShell>
  );
}
