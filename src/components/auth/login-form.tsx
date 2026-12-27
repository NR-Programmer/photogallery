"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { LoaderCircle } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { PasswordInput } from "@/components/auth/password-input";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ROUTES } from "@/constants/app";
import { loginAction } from "@/features/auth/actions";
import { loginSchema, type LoginInput } from "@/lib/validations/auth";

const NETWORK_ERROR =
  "Tidak dapat terhubung ke server. Periksa koneksi lalu coba lagi.";

type LoginFormProps = {
  notice?: string;
};

export function LoginForm({ notice }: LoginFormProps) {
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);

    try {
      const result = await loginAction(values);

      if (!result.ok) {
        setFormError(result.error);
        toast.error(result.error);
        return;
      }

      toast.success("Berhasil masuk.");
      router.replace(ROUTES.home);
      router.refresh();
    } catch {
      setFormError(NETWORK_ERROR);
      toast.error(NETWORK_ERROR);
    }
  });

  return (
    <div>
      <Card>
        <CardHeader>
          <h2 className="font-display text-3xl leading-none">Masuk</h2>
          <CardDescription>
            Gunakan email dan kata sandi akunmu untuk melanjutkan.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {notice ? (
            <p
              role="status"
              className="mb-5 border-l-2 border-primary bg-muted px-4 py-3 text-sm text-foreground"
            >
              {notice}
            </p>
          ) : null}

          <form
            noValidate
            onSubmit={onSubmit}
            aria-busy={isSubmitting}
            className="flex flex-col gap-5"
          >
            <div className="flex flex-col gap-2">
              <Label htmlFor="login-email">Email</Label>
              <Input
                id="login-email"
                type="email"
                inputMode="email"
                autoComplete="email"
                placeholder="nama@contoh.com"
                aria-invalid={Boolean(errors.email)}
                aria-describedby={
                  errors.email ? "login-email-error" : undefined
                }
                disabled={isSubmitting}
                {...register("email")}
              />
              {errors.email ? (
                <p id="login-email-error" className="text-sm text-destructive">
                  {errors.email.message}
                </p>
              ) : null}
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="login-password">Kata sandi</Label>
              <PasswordInput
                id="login-password"
                autoComplete="current-password"
                aria-invalid={Boolean(errors.password)}
                aria-describedby={
                  errors.password ? "login-password-error" : undefined
                }
                disabled={isSubmitting}
                {...register("password")}
              />
              {errors.password ? (
                <p
                  id="login-password-error"
                  className="text-sm text-destructive"
                >
                  {errors.password.message}
                </p>
              ) : null}
              <Link
                href={ROUTES.forgotPassword}
                className="inline-flex min-h-11 items-center self-end text-sm text-muted-foreground underline underline-offset-4 transition-colors hover:text-primary"
              >
                Lupa kata sandi?
              </Link>
            </div>

            {formError ? (
              <p
                role="alert"
                className="border-l-2 border-destructive bg-destructive/10 px-4 py-3 text-sm text-foreground"
              >
                {formError}
              </p>
            ) : null}

            <Button type="submit" size="lg" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <LoaderCircle className="animate-spin" aria-hidden="true" />
                  Memproses...
                </>
              ) : (
                "Masuk"
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      <p className="mt-4 text-sm text-muted-foreground sm:mt-5">
        Belum punya akun?{" "}
        <Link
          href={ROUTES.register}
          className="-my-3 inline-block py-3 text-foreground underline underline-offset-4 transition-colors hover:text-primary"
        >
          Daftar
        </Link>
      </p>
    </div>
  );
}
