"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { LoaderCircle } from "lucide-react";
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
import { Label } from "@/components/ui/label";
import { ROUTES } from "@/constants/app";
import { updatePasswordAction } from "@/features/auth/actions";
import {
  resetPasswordSchema,
  type ResetPasswordInput,
} from "@/lib/validations/auth";

const NETWORK_ERROR =
  "Tidak dapat terhubung ke server. Periksa koneksi lalu coba lagi.";

export function ResetPasswordForm() {
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordInput>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: "", confirmPassword: "" },
  });
  const passwordValue = useWatch({ control, name: "password" });

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);

    try {
      const result = await updatePasswordAction(values);

      if (!result.ok) {
        setFormError(result.error);
        toast.error(result.error);
        return;
      }

      toast.success("Kata sandi berhasil diperbarui.");
      router.replace(`${ROUTES.login}?notice=password-updated`);
      router.refresh();
    } catch {
      setFormError(NETWORK_ERROR);
      toast.error(NETWORK_ERROR);
    }
  });

  return (
    <Card>
      <CardHeader>
        <h2 className="font-display text-3xl leading-none">
          Atur ulang kata sandi
        </h2>
        <CardDescription>
          Buat kata sandi baru minimal 8 karakter. Setelah disimpan, semua sesi
          di perangkat lain akan keluar.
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
            <Label htmlFor="reset-password">Kata sandi baru</Label>
            <PasswordInput
              id="reset-password"
              autoComplete="new-password"
              placeholder="Minimal 8 karakter"
              aria-invalid={Boolean(errors.password)}
              aria-describedby={
                errors.password
                  ? "reset-password-error reset-password-strength"
                  : "reset-password-strength"
              }
              disabled={isSubmitting}
              {...register("password")}
            />
            {errors.password ? (
              <p id="reset-password-error" className="text-sm text-destructive">
                {errors.password.message}
              </p>
            ) : null}
            <PasswordStrengthMeter
              id="reset-password-strength"
              value={passwordValue}
            />
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="reset-confirm-password">
              Konfirmasi kata sandi baru
            </Label>
            <PasswordInput
              id="reset-confirm-password"
              autoComplete="new-password"
              aria-invalid={Boolean(errors.confirmPassword)}
              aria-describedby={
                errors.confirmPassword
                  ? "reset-confirm-password-error"
                  : undefined
              }
              disabled={isSubmitting}
              {...register("confirmPassword")}
            />
            {errors.confirmPassword ? (
              <p
                id="reset-confirm-password-error"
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
                Menyimpan...
              </>
            ) : (
              "Simpan kata sandi"
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
