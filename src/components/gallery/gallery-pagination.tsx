import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { GALLERY_PAGE_SIZE, ROUTES } from "@/constants/app";
import type { GalleryPage } from "@/features/gallery/types";

function getPageHref(page: number): string {
  return page <= 1
    ? `${ROUTES.home}#galeri`
    : `${ROUTES.home}?page=${page}#galeri`;
}

export function GalleryPagination({
  page,
  totalPages,
  total,
}: Pick<GalleryPage, "page" | "totalPages" | "total">) {
  if (totalPages <= 1) {
    return null;
  }

  const firstItem = (page - 1) * GALLERY_PAGE_SIZE + 1;
  const lastItem = Math.min(page * GALLERY_PAGE_SIZE, total);

  return (
    <nav
      aria-label="Paginasi galeri"
      className="mt-10 flex flex-col gap-4 md:mt-14 md:flex-row md:items-center md:justify-between"
    >
      <p className="text-sm text-muted-foreground">
        Menampilkan {firstItem}–{lastItem} dari {total} foto · Halaman {page}{" "}
        dari {totalPages}
      </p>
      <div className="flex items-center gap-3">
        {page > 1 ? (
          <Button asChild variant="outline">
            <Link href={getPageHref(page - 1)} rel="prev">
              Sebelumnya
            </Link>
          </Button>
        ) : (
          <Button variant="outline" disabled>
            Sebelumnya
          </Button>
        )}
        {page < totalPages ? (
          <Button asChild variant="outline">
            <Link href={getPageHref(page + 1)} rel="next">
              Berikutnya
            </Link>
          </Button>
        ) : (
          <Button variant="outline" disabled>
            Berikutnya
          </Button>
        )}
      </div>
    </nav>
  );
}

export function GallerySkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Memuat galeri"
      className="mt-8 grid gap-x-6 gap-y-10 sm:grid-cols-2 md:mt-12 md:gap-y-12 lg:grid-cols-3"
    >
      {Array.from({ length: 6 }, (_, index) => (
        <div key={index} className="flex flex-col gap-4">
          <Skeleton className="aspect-[4/3] w-full rounded-xl" />
          <div className="flex flex-col gap-2">
            <Skeleton className="h-7 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
          </div>
        </div>
      ))}
    </div>
  );
}
