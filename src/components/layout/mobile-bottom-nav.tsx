"use client";

import {
  ImageIcon,
  ImagesIcon,
  LogInIcon,
  UploadIcon,
  UserPlusIcon,
  UserRoundIcon,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

import { LogoutConfirmForm } from "@/components/auth/logout-button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { ROUTES } from "@/constants/app";
import type { AuthUser } from "@/features/auth/types";
import { cn } from "@/lib/utils";

type MobileNavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
};

const GUEST_ITEMS: MobileNavItem[] = [
  { href: ROUTES.home, label: "Galeri", icon: ImagesIcon },
  { href: ROUTES.login, label: "Masuk", icon: LogInIcon },
  { href: ROUTES.register, label: "Daftar", icon: UserPlusIcon },
];

const USER_ITEMS: MobileNavItem[] = [
  { href: ROUTES.home, label: "Galeri", icon: ImagesIcon },
  { href: ROUTES.upload, label: "Unggah", icon: UploadIcon },
  { href: ROUTES.myPhotos, label: "Foto saya", icon: ImageIcon },
];

const ITEM_CLASS =
  "flex min-h-14 flex-1 flex-col items-center justify-center gap-1 px-2 py-2 text-xs font-medium transition-colors focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring focus-visible:outline-none";

function isActive(pathname: string, href: string) {
  return href === ROUTES.home
    ? pathname === href
    : pathname === href || pathname.startsWith(`${href}/`);
}

function NavLink({ item, active }: { item: MobileNavItem; active: boolean }) {
  const Icon = item.icon;

  return (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      className={cn(
        ITEM_CLASS,
        active ? "text-primary" : "text-muted-foreground hover:text-foreground",
      )}
    >
      <Icon aria-hidden="true" className="size-5" />
      <span>{item.label}</span>
    </Link>
  );
}

export function MobileBottomNav({ user }: { user: AuthUser | null }) {
  const pathname = usePathname();
  const [accountOpen, setAccountOpen] = useState(false);

  if (!user) {
    return (
      <nav
        aria-label="Navigasi bawah"
        className="mx-auto flex w-full max-w-lg items-stretch"
      >
        {GUEST_ITEMS.map((item) => (
          <NavLink
            key={item.href}
            item={item}
            active={isActive(pathname, item.href)}
          />
        ))}
      </nav>
    );
  }

  return (
    <nav
      aria-label="Navigasi bawah"
      className="mx-auto flex w-full max-w-lg items-stretch"
    >
      {USER_ITEMS.map((item) => (
        <NavLink
          key={item.href}
          item={item}
          active={isActive(pathname, item.href)}
        />
      ))}
      <Dialog open={accountOpen} onOpenChange={setAccountOpen}>
        <DialogTrigger asChild>
          <button
            type="button"
            aria-haspopup="dialog"
            aria-expanded={accountOpen}
            className={cn(
              ITEM_CLASS,
              accountOpen
                ? "text-primary"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            <UserRoundIcon aria-hidden="true" className="size-5" />
            <span>Akun</span>
          </button>
        </DialogTrigger>
        <DialogContent showCloseButton={false}>
          <DialogHeader>
            <DialogTitle className="font-display text-3xl leading-none">
              Keluar dari akun?
            </DialogTitle>
            <DialogDescription className="leading-relaxed wrap-anywhere">
              Masuk sebagai {user.fullName}
              {user.email ? ` (${user.email})` : ""}. Sesi di perangkat ini akan
              berakhir dan kamu perlu masuk lagi untuk mengunggah dan mengelola
              foto.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <LogoutConfirmForm />
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </nav>
  );
}
