"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { LoaderCircle } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";

import { PasswordInput } from "@/components/auth/password-input";
import { PasswordStrengthMeter } from "@/components/auth/password-strength-meter";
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
import { registerAction } from "@/features/auth/actions";
import { registerSchema, type RegisterInput } from "@/lib/validations/auth";

const NETWORK_ERROR =
  "Tidak dapat terhubung ke server. Periksa koneksi lalu coba lagi.";

export function RegisterForm() {
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });
  const passwordValue = useWatch({ control, name: "password" });

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);

    try {
      const result = await registerAction(values);

      if (!result.ok) {
        setFormError(result.error);
        toast.error(result.error);
        return;
      }

      if (result.data.requiresEmailConfirmation) {
        toast.success(
          "Akun berhasil dibuat. Cek email untuk verifikasi sebelum masuk.",
        );
        router.push(ROUTES.login);
        return;
      }

      toast.success("Akun berhasil dibuat.");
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
          <h2 className="font-display text-3xl leading-none">Daftar</h2>
          <CardDescription>
            Buat akun untuk mulai mengunggah dan mengelola fotomu.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form
            noValidate
            onSubmit={onSubmit}
            aria-busy={isSubmitting}
            className="flex flex-col gap-5"
          >
            <div className="flex flex-col gap-2">
              <Label htmlFor="register-full-name">Nama lengkap</Label>
              <Input
                id="register-full-name"
                type="text"
                autoComplete="name"
                placeholder="Nama yang tampil di galeri"
                aria-invalid={Boolean(errors.fullName)}
                aria-describedby={
                  errors.fullName ? "register-full-name-error" : undefined
                }
                disabled={isSubmitting}
                {...register("fullName")}
              />
              {errors.fullName ? (
                <p
                  id="register-full-name-error"
                  className="text-sm text-destructive"
                >
                  {errors.fullName.message}
                </p>
              ) : null}
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="register-email">Email</Label>
              <Input
                id="register-email"
                type="email"
                inputMode="email"
                autoComplete="email"
                placeholder="nama@contoh.com"
                aria-invalid={Boolean(errors.email)}
                aria-describedby={
                  errors.email ? "register-email-error" : undefined
                }
                disabled={isSubmitting}
                {...register("email")}
              />
              {errors.email ? (
                <p
                  id="register-email-error"
                  className="text-sm text-destructive"
                >
                  {errors.email.message}
                </p>
              ) : null}
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="register-password">Kata sandi</Label>
              <PasswordInput
                id="register-password"
                autoComplete="new-password"
                placeholder="Minimal 8 karakter"
                aria-invalid={Boolean(errors.password)}
                aria-describedby={
                  errors.password
                    ? "register-password-error register-password-strength"
                    : "register-password-strength"
                }
                disabled={isSubmitting}
                {...register("password")}
              />
              {errors.password ? (
                <p
                  id="register-password-error"
                  className="text-sm text-destructive"
                >
                  {errors.password.message}
                </p>
              ) : null}
              <PasswordStrengthMeter
                id="register-password-strength"
                value={passwordValue}
              />
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="register-confirm-password">
                Konfirmasi kata sandi
              </Label>
              <PasswordInput
                id="register-confirm-password"
                autoComplete="new-password"
                aria-invalid={Boolean(errors.confirmPassword)}
                aria-describedby={
                  errors.confirmPassword
                    ? "register-confirm-password-error"
                    : undefined
                }
                disabled={isSubmitting}
                {...register("confirmPassword")}
              />
              {errors.confirmPassword ? (
                <p
                  id="register-confirm-password-error"
                  className="text-sm text-destructive"
                >
                  {errors.confirmPassword.message}
                </p>
              ) : null}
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
                "Daftar"
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      <p className="mt-4 text-sm text-muted-foreground sm:mt-5">
        Sudah punya akun?{" "}
        <Link
          href={ROUTES.login}
          className="-my-3 inline-block py-3 text-foreground underline underline-offset-4 transition-colors hover:text-primary"
        >
          Masuk
        </Link>
      </p>
    </div>
  );
}
