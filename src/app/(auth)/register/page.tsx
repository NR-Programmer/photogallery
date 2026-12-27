import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { AuthFormSkeleton, AuthShell } from "@/components/auth/auth-shell";
import { RegisterForm } from "@/components/auth/register-form";
import { ROUTES } from "@/constants/app";
import { getCurrentUser } from "@/features/auth/queries";

export const metadata: Metadata = {
  title: "Daftar",
};

async function RegisterSection() {
  const user = await getCurrentUser();

  if (user) {
    redirect(ROUTES.home);
  }

  return <RegisterForm />;
}

export default function RegisterPage() {
  return (
    <AuthShell
      title="Buat ruang karyamu."
      description="Daftar gratis untuk mulai membagikan fotomu di galeri."
    >
      <Suspense fallback={<AuthFormSkeleton />}>
        <RegisterSection />
      </Suspense>
    </AuthShell>
  );
}
