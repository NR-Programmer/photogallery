import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ROUTES } from "@/constants/app";

export function MyPhotosSkeleton() {
  return (
    <div aria-busy="true" aria-label="Memuat foto saya">
      <div className="grid gap-6 md:grid-cols-12 md:items-end">
        <div className="flex flex-col gap-4 md:col-span-8">
          <Skeleton className="h-14 w-2/3" />
          <Skeleton className="h-5 w-full max-w-lg" />
        </div>
        <Skeleton className="h-12 w-36 md:col-span-4 md:justify-self-end" />
      </div>
      <div className="mt-8 flex flex-col gap-3 border-b border-border pb-4 sm:mt-12 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
        <Skeleton className="h-11 w-full sm:h-10 sm:max-w-xs" />
        <Skeleton className="h-5 w-20" />
      </div>
      <div className="mt-4 flex flex-col gap-3">
        {Array.from({ length: 5 }, (_, index) => (
          <div
            key={index}
            className="flex items-center gap-4 border-b border-border/60 py-3"
          >
            <Skeleton className="h-12 w-16 rounded-lg" />
            <div className="flex flex-1 flex-col gap-2">
              <Skeleton className="h-4 w-1/3" />
              <Skeleton className="h-3 w-1/2" />
            </div>
            <Skeleton className="h-8 w-16" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function MyPhotosEmptyState() {
  return (
    <div className="mt-6 grid gap-6 rounded-xl bg-card p-6 sm:p-8 md:mt-8 md:grid-cols-12 md:items-end">
      <div className="md:col-span-8">
        <p className="font-display text-3xl leading-tight tracking-tight sm:text-4xl">
          Belum ada foto.
        </p>
        <p className="mt-3 max-w-[48ch] text-base leading-relaxed text-muted-foreground">
          Unggah foto pertamamu untuk mulai mengisi galeri dan halaman ini.
        </p>
      </div>
      <div className="md:col-span-4 md:justify-self-end">
        <Button asChild size="lg" className="hidden sm:inline-flex">
          <Link href={ROUTES.upload}>Unggah foto</Link>
        </Button>
      </div>
    </div>
  );
}

export function MyPhotosNoResults({ query }: { query: string }) {
  return (
    <div className="mt-6 flex flex-col items-start gap-4 rounded-xl bg-card p-6 sm:p-8 md:mt-8">
      <p className="font-display text-3xl leading-tight tracking-tight wrap-anywhere">
        Tidak ada foto yang cocok.
      </p>
      <p className="max-w-[48ch] text-base leading-relaxed wrap-anywhere text-muted-foreground">
        Tidak ditemukan foto dengan nama yang mengandung “{query}”.
      </p>
      <Button asChild variant="outline">
        <Link href={ROUTES.myPhotos}>Hapus pencarian</Link>
      </Button>
    </div>
  );
}

type PhotoErrorStateProps = {
  message: string;
  title?: string;
  href?: string;
  actionLabel?: string;
};

export function PhotoErrorState({
  message,
  title = "Daftar foto belum bisa dimuat.",
  href = ROUTES.myPhotos,
  actionLabel = "Coba lagi",
}: PhotoErrorStateProps) {
  return (
    <div
      role="alert"
      className="mt-6 flex flex-col items-start gap-4 rounded-xl bg-card p-6 sm:p-8 md:mt-8"
    >
      <p className="font-display text-3xl leading-tight tracking-tight">
        {title}
      </p>
      <p className="max-w-[48ch] text-base leading-relaxed text-muted-foreground">
        {message}
      </p>
      <Button asChild variant="outline">
        <Link href={href}>{actionLabel}</Link>
      </Button>
    </div>
  );
}
