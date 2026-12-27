"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { LoaderCircle } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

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
import { requestPasswordResetAction } from "@/features/auth/actions";
import {
  forgotPasswordSchema,
  type ForgotPasswordInput,
} from "@/lib/validations/auth";

const NETWORK_ERROR =
  "Tidak dapat terhubung ke server. Periksa koneksi lalu coba lagi.";

const SUCCESS_MESSAGE =
  "Jika email tersebut terdaftar, tautan reset kata sandi sudah dikirim. Cek kotak masuk dan folder spam.";

type ForgotPasswordFormProps = {
  notice?: string;
};

export function ForgotPasswordForm({ notice }: ForgotPasswordFormProps) {
  const [formError, setFormError] = useState<string | null>(null);
  const [sentMessage, setSentMessage] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordInput>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  });

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    setSentMessage(null);

    try {
      const result = await requestPasswordResetAction(values);

      if (!result.ok) {
        setFormError(result.error);
        toast.error(result.error);
        return;
      }

      setSentMessage(SUCCESS_MESSAGE);
      toast.success("Permintaan reset diproses.");
    } catch {
      setFormError(NETWORK_ERROR);
      toast.error(NETWORK_ERROR);
    }
  });

  const statusMessage = sentMessage ?? notice;

  return (
    <div>
      <Card>
        <CardHeader>
          <h2 className="font-display text-3xl leading-none">
            Reset kata sandi
          </h2>
          <CardDescription>
            Kami kirim tautan reset ke email terdaftar.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {statusMessage ? (
            <p
              role="status"
              className="mb-5 border-l-2 border-primary bg-muted px-4 py-3 text-sm text-foreground"
            >
              {statusMessage}
            </p>
          ) : null}

          <form
            noValidate
            onSubmit={onSubmit}
            aria-busy={isSubmitting}
            className="flex flex-col gap-5"
          >
            <div className="flex flex-col gap-2">
              <Label htmlFor="forgot-email">Email</Label>
              <Input
                id="forgot-email"
                type="email"
                inputMode="email"
                autoComplete="email"
                placeholder="nama@contoh.com"
                aria-invalid={Boolean(errors.email)}
                aria-describedby={
                  errors.email ? "forgot-email-error" : undefined
                }
                disabled={isSubmitting}
                {...register("email")}
              />
              {errors.email ? (
                <p id="forgot-email-error" className="text-sm text-destructive">
                  {errors.email.message}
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
                "Kirim tautan reset"
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      <p className="mt-4 text-sm text-muted-foreground sm:mt-5">
        Sudah ingat kata sandimu?{" "}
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
