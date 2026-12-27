import { z } from "zod";

import { MAX_PHOTO_SIZE_BYTES, PHOTO_MIME_TYPES } from "@/constants/app";

export const photoInputSchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, "Nama foto minimal 3 karakter")
    .max(150, "Nama foto maksimal 150 karakter"),
  description: z
    .string()
    .trim()
    .min(1, "Deskripsi wajib diisi")
    .max(1000, "Deskripsi maksimal 1.000 karakter"),
});

export type PhotoInput = z.infer<typeof photoInputSchema>;

export const photoIdSchema = z.string().uuid("Foto tidak valid.");

/** Shared client/server validation so the action never trusts the browser. */
export function getPhotoFileError(file: File): string | null {
  if (file.size === 0) {
    return "Pilih file foto.";
  }

  if (file.size > MAX_PHOTO_SIZE_BYTES) {
    return "Ukuran foto maksimal 5 MB.";
  }

  if (
    !PHOTO_MIME_TYPES.includes(file.type as (typeof PHOTO_MIME_TYPES)[number])
  ) {
    return "Format foto harus JPEG, PNG, atau WebP.";
  }

  return null;
}
