import type { Metadata } from "next";
import { Suspense } from "react";

import { Container } from "@/components/layout/container";
import { PhotoForm } from "@/components/photos/photo-form";
import { PhotoFormSkeleton } from "@/components/photos/photo-form-skeleton";
import { Skeleton } from "@/components/ui/skeleton";
import { requireUser } from "@/features/auth/queries";

export const metadata: Metadata = {
  title: "Unggah foto",
};

async function UploadContent() {
  await requireUser();

  return (
    <main className="flex-1">
      <Container className="grid gap-8 py-8 md:grid-cols-12 md:gap-8 md:py-section">
        <div className="md:col-span-5 md:row-start-1">
          <h1 className="font-display text-5xl leading-[0.95] tracking-tight sm:text-6xl md:text-7xl">
            Unggah fotomu.
          </h1>
          <p className="mt-4 max-w-[42ch] text-base leading-relaxed text-muted-foreground sm:mt-6 sm:text-lg">
            Pilih satu foto, beri nama dan cerita singkat, lalu bagikan ke
            galeri.
          </p>
        </div>

        <div className="md:col-span-6 md:col-start-7 md:row-span-2 md:row-start-1 md:self-start">
          <PhotoForm mode="create" />
        </div>

        <dl className="grid gap-4 border-t border-border pt-6 text-sm sm:grid-cols-3 sm:gap-5 md:col-span-5 md:col-start-1 md:row-start-2 md:mt-2 md:grid-cols-1 md:content-start md:gap-5 md:self-start md:border-t-0 md:pt-0">
          <div>
            <dt className="font-medium">Format</dt>
            <dd className="mt-1 text-muted-foreground">
              JPEG, PNG, atau WebP.
            </dd>
          </div>
          <div>
            <dt className="font-medium">Ukuran</dt>
            <dd className="mt-1 text-muted-foreground">
              Maksimal 5 MB per foto.
            </dd>
          </div>
          <div>
            <dt className="font-medium">Setelah unggah</dt>
            <dd className="mt-1 text-muted-foreground">
              Kamu diarahkan ke halaman Foto saya.
            </dd>
          </div>
        </dl>
      </Container>
    </main>
  );
}

function UploadSkeleton() {
  return (
    <main className="flex-1">
      <Container className="grid gap-8 py-8 md:grid-cols-12 md:gap-8 md:py-section">
        <div className="flex flex-col gap-5 md:col-span-5 md:row-start-1">
          <Skeleton className="h-14 w-4/5 sm:h-16" />
          <Skeleton className="h-5 w-full max-w-xl" />
          <Skeleton className="h-5 w-2/3 max-w-md" />
        </div>
        <div className="md:col-span-6 md:col-start-7 md:row-span-2 md:row-start-1">
          <PhotoFormSkeleton />
        </div>
        <div
          aria-hidden="true"
          className="hidden gap-5 border-t border-border pt-6 md:col-span-5 md:col-start-1 md:row-start-2 md:mt-2 md:grid md:grid-cols-1 md:border-t-0 md:pt-0"
        >
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </div>
      </Container>
    </main>
  );
}

export default function UploadPage() {
  return (
    <Suspense fallback={<UploadSkeleton />}>
      <UploadContent />
    </Suspense>
  );
}
