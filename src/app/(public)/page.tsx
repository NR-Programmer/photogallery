import Link from "next/link";
import { Suspense } from "react";

import {
  GalleryPagination,
  GallerySkeleton,
} from "@/components/gallery/gallery-pagination";
import {
  GalleryEmptyState,
  GalleryErrorState,
  GalleryOutOfRangeState,
} from "@/components/gallery/gallery-states";
import { PhotoGallery } from "@/components/gallery/photo-gallery";
import { Container } from "@/components/layout/container";
import { OfflineNotice } from "@/components/shared/offline-notice";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ROUTES } from "@/constants/app";
import { getCurrentUser } from "@/features/auth/queries";
import { getGalleryPhotos } from "@/features/gallery/queries";

async function HomeActions() {
  const user = await getCurrentUser();

  return (
    <div className="mt-6 flex flex-wrap items-center gap-3 md:mt-8">
      <Button asChild size="lg">
        <Link href={ROUTES.upload}>
          {user ? "Unggah foto" : "Mulai unggah"}
        </Link>
      </Button>
      {user ? (
        <Button asChild variant="ghost" size="lg">
          <Link href={ROUTES.myPhotos}>Foto saya</Link>
        </Button>
      ) : (
        <Button asChild variant="ghost" size="lg">
          <Link href={ROUTES.login}>Masuk</Link>
        </Button>
      )}
    </div>
  );
}

async function GalleryContent({
  searchParams,
}: {
  searchParams: PageProps<"/">["searchParams"];
}) {
  const params = await searchParams;
  const result = await getGalleryPhotos(params.page);

  if (!result.ok) {
    return <GalleryErrorState message={result.error} />;
  }

  const { photos, page, total, totalPages } = result.data;

  if (photos.length === 0) {
    if (total > 0) {
      return <GalleryOutOfRangeState page={page} totalPages={totalPages} />;
    }

    const user = await getCurrentUser();
    return <GalleryEmptyState isAuthenticated={user !== null} />;
  }

  return (
    <>
      <PhotoGallery key={page} photos={photos} />
      <GalleryPagination page={page} totalPages={totalPages} total={total} />
    </>
  );
}

export default function HomePage({ searchParams }: PageProps<"/">) {
  return (
    <main className="flex-1">
      <Container className="grid gap-6 pt-8 pb-12 md:grid-cols-12 md:items-end md:gap-10 md:py-section">
        <div className="md:col-span-8">
          <h1 className="font-display text-[clamp(3.25rem,9vw,7.5rem)] leading-[0.88] tracking-tight">
            Setiap foto punya ruang.
          </h1>
        </div>
        <div className="md:col-span-4 md:pb-2">
          <p className="max-w-[38ch] text-base leading-relaxed text-muted-foreground sm:text-lg">
            PhotoGallery adalah ruang berbagi foto yang tenang. Unggah karya,
            telusuri galeri, dan beri apresiasi pada foto yang berhenti di
            matamu.
          </p>
          <Suspense
            fallback={
              <div
                className="mt-6 flex items-center gap-3 md:mt-8"
                aria-hidden="true"
              >
                <Skeleton className="h-12 w-36 rounded-lg" />
                <Skeleton className="h-12 w-24 rounded-lg" />
              </div>
            }
          >
            <HomeActions />
          </Suspense>
        </div>
      </Container>

      <section
        id="galeri"
        aria-labelledby="gallery-heading"
        className="scroll-mt-8 bg-card py-12 md:py-section"
      >
        <Container>
          <div className="grid gap-4 md:grid-cols-12 md:items-end md:gap-8">
            <h2
              id="gallery-heading"
              className="font-display text-4xl leading-none sm:text-5xl md:col-span-6"
            >
              Galeri terbaru
            </h2>
            <div className="md:col-span-5 md:col-start-8">
              <p className="max-w-[44ch] text-base leading-relaxed text-muted-foreground">
                Karya terbaru dari komunitas PhotoGallery, diurutkan dari
                unggahan paling baru.
              </p>
              <OfflineNotice />
            </div>
          </div>
          <Suspense fallback={<GallerySkeleton />}>
            <GalleryContent searchParams={searchParams} />
          </Suspense>
        </Container>
      </section>
    </main>
  );
}
