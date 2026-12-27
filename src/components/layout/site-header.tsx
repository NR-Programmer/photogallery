import Link from "next/link";
import { Suspense } from "react";

import { LogoutButton } from "@/components/auth/logout-button";
import { Container } from "@/components/layout/container";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { APP_NAME, ROUTES } from "@/constants/app";
import { getCurrentUser } from "@/features/auth/queries";

const navLinkClass =
  "text-muted-foreground transition-colors hover:text-foreground";

async function AuthNavItems() {
  const user = await getCurrentUser();

  if (!user) {
    return (
      <>
        <Link href={ROUTES.login} className={navLinkClass}>
          Masuk
        </Link>
        <Button asChild size="sm">
          <Link href={ROUTES.register}>Daftar</Link>
        </Button>
      </>
    );
  }

  return (
    <>
      <Link href={ROUTES.upload} className={navLinkClass}>
        Unggah
      </Link>
      <Link href={ROUTES.myPhotos} className={navLinkClass}>
        Foto saya
      </Link>
      <span className="max-w-40 truncate text-foreground" title={user.fullName}>
        {user.fullName}
      </span>
      <LogoutButton />
    </>
  );
}

export function SiteHeader() {
  return (
    <header className="pt-[env(safe-area-inset-top)]">
      <Container className="flex flex-wrap items-center justify-between gap-x-8 gap-y-4 py-5 md:py-6">
        <Link
          href={ROUTES.home}
          className="-my-2.5 inline-flex min-h-11 items-center py-2.5 font-display text-2xl leading-none tracking-tight"
        >
          {APP_NAME}
        </Link>
        <nav
          aria-label="Navigasi utama"
          className="hidden flex-wrap items-center gap-x-5 gap-y-2 text-sm sm:gap-x-7 md:flex"
        >
          <Link href={ROUTES.home} className={navLinkClass}>
            Galeri
          </Link>
          <Suspense
            fallback={
              <Skeleton aria-hidden="true" className="h-9 w-28 rounded-lg" />
            }
          >
            <AuthNavItems />
          </Suspense>
        </nav>
      </Container>
    </header>
  );
}
