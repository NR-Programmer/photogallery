"use client";

import { useFormStatus } from "react-dom";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { logoutAction } from "@/features/auth/actions";

function LogoutConfirmActions() {
  const { pending } = useFormStatus();

  return (
    <>
      <DialogClose asChild>
        <Button type="button" variant="outline" disabled={pending}>
          Batal
        </Button>
      </DialogClose>
      <Button type="submit" variant="destructive" disabled={pending}>
        {pending ? "Keluar..." : "Keluar"}
      </Button>
    </>
  );
}

export function LogoutConfirmForm() {
  return (
    <form action={logoutAction} className="contents">
      <LogoutConfirmActions />
    </form>
  );
}

export function LogoutButton() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          Keluar
        </Button>
      </DialogTrigger>
      <DialogContent showCloseButton={false}>
        <DialogHeader>
          <DialogTitle className="font-display text-3xl leading-none">
            Keluar dari akun?
          </DialogTitle>
          <DialogDescription className="leading-relaxed">
            Sesi di perangkat ini akan berakhir. Kamu perlu masuk lagi untuk
            mengunggah dan mengelola foto.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <LogoutConfirmForm />
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
