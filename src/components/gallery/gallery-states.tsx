import Link from "next/link";

import { Button } from "@/components/ui/button";
import { ROUTES } from "@/constants/app";

export function GalleryErrorState({ message }: { message: string }) {
  return (
    <div
      role="alert"
      className="mt-8 flex flex-col items-start gap-4 rounded-xl bg-background p-6 md:mt-12 md:p-8"
    >
      <p className="font-display text-3xl leading-tight tracking-tight">
        Galeri belum bisa dimuat.
      </p>
      <p className="max-w-[48ch] text-base leading-relaxed text-muted-foreground">
        {message}
      </p>
      <Button asChild variant="outline">
        <Link href={`${ROUTES.home}#galeri`}>Coba lagi</Link>
      </Button>
    </div>
  );
}

export function GalleryEmptyState({
  isAuthenticated,
}: {
  isAuthenticated: boolean;
}) {
  return (
    <div className="mt-8 grid gap-6 rounded-xl bg-background p-6 md:mt-12 md:grid-cols-12 md:items-end md:p-8">
      <div className="md:col-span-8">
        <p className="font-display text-3xl leading-tight tracking-tight sm:text-4xl">
          Belum ada foto.
        </p>
        <p className="mt-3 max-w-[48ch] text-base leading-relaxed text-muted-foreground">
          {isAuthenticated
            ? "Jadilah yang pertama mengunggah karya ke galeri."
            : "Daftar dan unggah foto pertamamu untuk memulai galeri."}
        </p>
      </div>
      <div className="md:col-span-4 md:justify-self-end">
        <Button asChild size="lg">
          <Link href={isAuthenticated ? ROUTES.upload : ROUTES.register}>
            {isAuthenticated ? "Unggah foto" : "Daftar sekarang"}
          </Link>
        </Button>
      </div>
    </div>
  );
}

export function GalleryOutOfRangeState({
  page,
  totalPages,
}: {
  page: number;
  totalPages: number;
}) {
  return (
    <div className="mt-8 flex flex-col items-start gap-4 rounded-xl bg-background p-6 md:mt-12 md:p-8">
      <p className="font-display text-3xl leading-tight tracking-tight">
        Halaman {page} tidak tersedia.
      </p>
      <p className="max-w-[48ch] text-base leading-relaxed text-muted-foreground">
        Galeri saat ini hanya memiliki {totalPages} halaman.
      </p>
      <Button asChild variant="outline">
        <Link href={`${ROUTES.home}#galeri`}>Kembali ke halaman pertama</Link>
      </Button>
    </div>
  );
}
