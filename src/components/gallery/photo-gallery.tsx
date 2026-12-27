"use client";

import { HeartIcon, XIcon } from "lucide-react";
import Image from "next/image";
import { useRef, useState } from "react";
import { toast } from "sonner";

import { LikeButton } from "@/components/gallery/like-button";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { GalleryPhoto } from "@/features/gallery/types";
import { likePhotoAction } from "@/features/likes/actions";

const NETWORK_ERROR =
  "Tidak dapat terhubung ke server. Periksa koneksi lalu coba lagi.";

type PhotoGalleryProps = {
  photos: GalleryPhoto[];
};

export function PhotoGallery({ photos }: PhotoGalleryProps) {
  const [items, setItems] = useState(photos);
  const [selectedPhotoId, setSelectedPhotoId] = useState<string | null>(null);
  const [pendingIds, setPendingIds] = useState<Set<string>>(() => new Set());
  const pendingIdsRef = useRef<Set<string>>(new Set());

  const selectedPhoto =
    items.find((photo) => photo.id === selectedPhotoId) ?? null;

  function adjustLikeCount(photoId: string, delta: number) {
    setItems((current) =>
      current.map((photo) =>
        photo.id === photoId
          ? { ...photo, likeCount: Math.max(0, photo.likeCount + delta) }
          : photo,
      ),
    );
  }

  async function handleLike(photoId: string) {
    if (pendingIdsRef.current.has(photoId)) {
      return;
    }

    pendingIdsRef.current.add(photoId);
    setPendingIds(new Set(pendingIdsRef.current));
    adjustLikeCount(photoId, 1);

    try {
      const result = await likePhotoAction(photoId);

      if (!result.ok) {
        adjustLikeCount(photoId, -1);
        toast.error(result.error);
      }
    } catch {
      adjustLikeCount(photoId, -1);
      toast.error(NETWORK_ERROR);
    } finally {
      pendingIdsRef.current.delete(photoId);
      setPendingIds(new Set(pendingIdsRef.current));
    }
  }

  return (
    <>
      <ul className="mt-8 grid gap-x-6 gap-y-10 sm:grid-cols-2 md:mt-12 md:gap-y-12 lg:grid-cols-3">
        {items.map((photo) => (
          <li key={photo.id}>
            <article className="group relative">
              <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-muted">
                <Image
                  src={photo.imageUrl}
                  alt={photo.name}
                  fill
                  loading="lazy"
                  sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                  className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                />
              </div>
              <div className="mt-4 flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <h3 className="truncate font-display text-2xl leading-tight tracking-tight">
                    {photo.name}
                  </h3>
                  <p className="mt-1 truncate text-sm text-muted-foreground">
                    oleh {photo.ownerName}
                  </p>
                </div>
                <LikeButton
                  photoId={photo.id}
                  photoName={photo.name}
                  likeCount={photo.likeCount}
                  pending={pendingIds.has(photo.id)}
                  onLike={handleLike}
                />
              </div>
              <button
                type="button"
                aria-label={`Lihat detail ${photo.name}`}
                onClick={() => setSelectedPhotoId(photo.id)}
                className="absolute inset-0 z-10 rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
              />
            </article>
          </li>
        ))}
      </ul>

      <Dialog
        open={selectedPhoto !== null}
        onOpenChange={(open) => {
          if (!open) {
            setSelectedPhotoId(null);
          }
        }}
      >
        <DialogContent
          showCloseButton={false}
          className="max-h-[90svh] gap-0 overflow-y-auto p-0 sm:max-w-4xl"
        >
          {selectedPhoto ? (
            <>
              <DialogClose asChild>
                <Button
                  variant="secondary"
                  size="icon-sm"
                  className="absolute top-3 right-3 z-10"
                >
                  <XIcon />
                  <span className="sr-only">Tutup</span>
                </Button>
              </DialogClose>
              <div className="grid md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
                <div className="relative aspect-[4/3] w-full bg-background md:aspect-auto md:min-h-[32rem]">
                  <Image
                    src={selectedPhoto.imageUrl}
                    alt={selectedPhoto.name}
                    fill
                    sizes="(min-width: 768px) 60vw, 100vw"
                    className="object-contain"
                  />
                </div>
                <div className="flex flex-col gap-6 p-5 sm:p-8">
                  <DialogHeader className="gap-3">
                    <DialogTitle className="font-display text-3xl leading-tight tracking-tight wrap-anywhere sm:text-4xl">
                      {selectedPhoto.name}
                    </DialogTitle>
                    <DialogDescription className="text-base leading-relaxed wrap-anywhere text-muted-foreground">
                      {selectedPhoto.description}
                    </DialogDescription>
                  </DialogHeader>

                  <dl className="grid gap-4 text-sm">
                    <div className="flex items-baseline justify-between gap-4">
                      <dt className="text-muted-foreground">Pemilik</dt>
                      <dd className="text-right">{selectedPhoto.ownerName}</dd>
                    </div>
                    <div className="flex items-baseline justify-between gap-4">
                      <dt className="text-muted-foreground">Diunggah</dt>
                      <dd className="text-right">
                        <time dateTime={selectedPhoto.createdAt}>
                          {selectedPhoto.uploadedAtLabel}
                        </time>
                      </dd>
                    </div>
                    <div className="flex items-baseline justify-between gap-4">
                      <dt className="text-muted-foreground">Suka</dt>
                      <dd className="inline-flex items-center gap-1.5">
                        <HeartIcon className="size-4" aria-hidden="true" />
                        {selectedPhoto.likeCount}
                      </dd>
                    </div>
                  </dl>

                  <div className="mt-auto grid gap-3 pt-2">
                    <LikeButton
                      photoId={selectedPhoto.id}
                      photoName={selectedPhoto.name}
                      likeCount={selectedPhoto.likeCount}
                      pending={pendingIds.has(selectedPhoto.id)}
                      onLike={handleLike}
                      appearance="detail"
                    />
                    <DialogClose asChild>
                      <Button variant="outline" className="w-full">
                        Tutup
                      </Button>
                    </DialogClose>
                  </div>
                </div>
              </div>
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </>
  );
}
