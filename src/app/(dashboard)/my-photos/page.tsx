import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { Container } from "@/components/layout/container";
import { MyPhotosSearch } from "@/components/photos/my-photos-search";
import {
  MyPhotosEmptyState,
  MyPhotosNoResults,
  MyPhotosSkeleton,
  PhotoErrorState,
} from "@/components/photos/my-photos-states";
import { MyPhotosTable } from "@/components/photos/my-photos-table";
import { OfflineNotice } from "@/components/shared/offline-notice";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/constants/app";
import { requireUser } from "@/features/auth/queries";
import { getMyPhotos } from "@/features/photos/queries";

export const metadata: Metadata = {
  title: "Foto saya",
};

async function MyPhotosContent({
  searchParams,
}: {
  searchParams: PageProps<"/my-photos">["searchParams"];
}) {
  const user = await requireUser();
  const params = await searchParams;
  const rawQuery = Array.isArray(params.q) ? params.q[0] : params.q;
  const query = rawQuery?.trim().slice(0, 150) ?? "";
  const result = await getMyPhotos(user.id, query || undefined);

  return (
    <>
      <div className="grid gap-6 md:grid-cols-12 md:items-end">
        <div className="md:col-span-8">
          <h1 className="font-display text-5xl leading-[0.95] tracking-tight sm:text-6xl md:text-7xl">
            Foto saya.
          </h1>
          <p className="mt-4 max-w-[46ch] text-base leading-relaxed text-muted-foreground sm:mt-6 sm:text-lg">
            Kelola foto yang sudah kamu unggah: cari, perbarui detail, atau
            hapus foto yang tidak ingin ditampilkan lagi.
          </p>
          <OfflineNotice />
        </div>
        <div className="md:col-span-4 md:justify-self-end">
          <Button asChild size="lg">
            <Link href={ROUTES.upload}>Unggah foto</Link>
          </Button>
        </div>
      </div>

      <div className="mt-8 flex flex-col gap-3 border-b border-border pb-4 sm:mt-12 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
        <MyPhotosSearch query={query} />
        {result.ok ? (
          <p className="truncate text-sm text-muted-foreground">
            {query
              ? `${result.data.length} hasil untuk “${query}”`
              : `${result.data.length} foto`}
          </p>
        ) : null}
      </div>

      {!result.ok ? (
        <PhotoErrorState message={result.error} />
      ) : result.data.length === 0 ? (
        query ? (
          <MyPhotosNoResults query={query} />
        ) : (
          <MyPhotosEmptyState />
        )
      ) : (
        <MyPhotosTable photos={result.data} />
      )}
    </>
  );
}

export default function MyPhotosPage({
  searchParams,
}: PageProps<"/my-photos">) {
  return (
    <main className="flex-1">
      <Container className="py-8 md:py-section">
        <Suspense fallback={<MyPhotosSkeleton />}>
          <MyPhotosContent searchParams={searchParams} />
        </Suspense>
      </Container>
    </main>
  );
}
