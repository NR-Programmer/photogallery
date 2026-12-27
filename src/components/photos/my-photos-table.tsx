import { Heart, Pencil } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { DeletePhotoDialog } from "@/components/photos/delete-photo-dialog";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/constants/app";
import type { MyPhoto } from "@/features/photos/types";

export function MyPhotosTable({ photos }: { photos: MyPhoto[] }) {
  return (
    <>
      <ul className="mt-2 divide-y divide-border/60 border-b border-border/60 md:hidden">
        {photos.map((photo) => (
          <li key={photo.id} className="py-4">
            <article className="flex gap-4">
              <div className="relative size-20 shrink-0 overflow-hidden rounded-lg bg-muted">
                <Image
                  src={photo.imageUrl}
                  alt=""
                  fill
                  loading="lazy"
                  sizes="80px"
                  className="object-cover"
                />
              </div>
              <div className="min-w-0 flex-1">
                <h3
                  className="line-clamp-2 font-display text-xl leading-tight tracking-tight wrap-anywhere"
                  title={photo.name}
                >
                  {photo.name}
                </h3>
                <p className="mt-1 line-clamp-2 text-sm leading-relaxed wrap-anywhere text-muted-foreground">
                  {photo.description}
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                  <time dateTime={photo.createdAt}>
                    {photo.uploadedAtLabel}
                  </time>
                  <span
                    aria-label={`${photo.likeCount} suka`}
                    className="inline-flex items-center gap-1"
                  >
                    <Heart className="size-3.5" aria-hidden="true" />
                    <span aria-hidden="true">{photo.likeCount}</span>
                  </span>
                </div>
              </div>
            </article>
            <div className="mt-2 flex items-center justify-end gap-1">
              <Button
                asChild
                variant="ghost"
                size="sm"
                className="text-muted-foreground hover:text-foreground"
              >
                <Link
                  href={`${ROUTES.myPhotos}/${photo.id}/edit`}
                  aria-label={`Edit ${photo.name}`}
                >
                  <Pencil aria-hidden="true" />
                  <span>Edit</span>
                </Link>
              </Button>
              <DeletePhotoDialog
                photoId={photo.id}
                photoName={photo.name}
                showLabel
              />
            </div>
          </li>
        ))}
      </ul>

      <div className="mt-6 hidden overflow-x-auto md:block">
        <table className="w-full border-collapse text-left text-sm">
          <caption className="sr-only">Daftar foto milikmu</caption>
          <thead>
            <tr className="border-b border-border text-xs text-muted-foreground">
              <th
                scope="col"
                className="hidden px-3 py-3 font-medium md:table-cell"
              >
                No
              </th>
              <th scope="col" className="px-2 py-3 font-medium sm:px-3">
                Foto
              </th>
              <th scope="col" className="px-2 py-3 font-medium sm:px-3">
                Nama
              </th>
              <th
                scope="col"
                className="hidden px-3 py-3 font-medium lg:table-cell"
              >
                Deskripsi
              </th>
              <th scope="col" className="px-2 py-3 font-medium sm:px-3">
                Like
              </th>
              <th
                scope="col"
                className="hidden px-3 py-3 font-medium sm:table-cell"
              >
                Tanggal upload
              </th>
              <th
                scope="col"
                className="px-2 py-3 text-right font-medium sm:px-3"
              >
                Aksi
              </th>
            </tr>
          </thead>
          <tbody>
            {photos.map((photo, index) => (
              <tr
                key={photo.id}
                className="border-b border-border/60 align-middle transition-colors hover:bg-muted/30"
              >
                <td className="hidden px-3 py-3 text-muted-foreground md:table-cell">
                  {index + 1}
                </td>
                <td className="px-2 py-3 sm:px-3">
                  <div className="relative h-12 w-16 overflow-hidden rounded-lg bg-muted">
                    <Image
                      src={photo.imageUrl}
                      alt=""
                      fill
                      loading="lazy"
                      sizes="64px"
                      className="object-cover"
                    />
                  </div>
                </td>
                <td className="max-w-[12ch] px-2 py-3 sm:max-w-[18ch] sm:px-3">
                  <p className="truncate font-medium" title={photo.name}>
                    {photo.name}
                  </p>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground lg:hidden">
                    {photo.description}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground sm:hidden">
                    {photo.uploadedAtLabel}
                  </p>
                </td>
                <td className="hidden max-w-[28ch] px-3 py-3 text-muted-foreground lg:table-cell">
                  <p className="line-clamp-2">{photo.description}</p>
                </td>
                <td className="px-2 py-3 sm:px-3">
                  <span
                    aria-label={`${photo.likeCount} suka`}
                    className="inline-flex items-center gap-1.5 text-muted-foreground"
                  >
                    <Heart className="size-3.5" aria-hidden="true" />
                    <span aria-hidden="true">{photo.likeCount}</span>
                  </span>
                </td>
                <td className="hidden px-3 py-3 whitespace-nowrap text-muted-foreground sm:table-cell">
                  <time dateTime={photo.createdAt}>
                    {photo.uploadedAtLabel}
                  </time>
                </td>
                <td className="px-2 py-3 sm:px-3">
                  <div className="flex items-center justify-end gap-1">
                    <Button asChild variant="ghost" size="sm">
                      <Link
                        href={`${ROUTES.myPhotos}/${photo.id}/edit`}
                        aria-label={`Edit ${photo.name}`}
                      >
                        <Pencil aria-hidden="true" />
                        <span className="hidden sm:inline">Edit</span>
                      </Link>
                    </Button>
                    <DeletePhotoDialog
                      photoId={photo.id}
                      photoName={photo.name}
                    />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
