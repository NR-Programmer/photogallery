"use server";

import { revalidatePath } from "next/cache";

import { PHOTO_BUCKET, ROUTES } from "@/constants/app";
import { getCurrentUser } from "@/features/auth/queries";
import { readSupabaseEnv } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";
import {
  getPhotoFileError,
  photoIdSchema,
  photoInputSchema,
} from "@/lib/validations/photo";
import type { ActionResult } from "@/types";

const MESSAGES = {
  config: "Supabase belum dikonfigurasi. Hubungi pengelola aplikasi.",
  generic: "Terjadi kesalahan. Coba lagi.",
  session: "Sesi berakhir. Masuk kembali lalu coba lagi.",
  invalidInput: "Data yang dikirim tidak valid.",
  fileRequired: "Pilih file foto.",
  uploadFailed: "Foto gagal diunggah. Periksa koneksi lalu coba lagi.",
  saveFailed: "Foto gagal disimpan. Periksa koneksi lalu coba lagi.",
  deleteFailed: "Foto gagal dihapus. Periksa koneksi lalu coba lagi.",
  notFound: "Foto tidak ditemukan atau bukan milikmu.",
} as const;

const MIME_EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

function getString(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

function parsePhotoInput(formData: FormData) {
  return photoInputSchema.safeParse({
    name: getString(formData, "name"),
    description: getString(formData, "description"),
  });
}

function getSelectedFile(formData: FormData): File | null {
  const value = formData.get("image");
  return value instanceof File && value.size > 0 ? value : null;
}

function getStoragePath(userId: string, file: File): string {
  const extension = MIME_EXTENSIONS[file.type] ?? "jpg";
  return `${userId}/${crypto.randomUUID()}.${extension}`;
}

async function removeUploadedObject(path: string): Promise<void> {
  try {
    const supabase = await createClient();
    await supabase.storage.from(PHOTO_BUCKET).remove([path]);
  } catch {
    // Cleanup is best-effort; the caller still needs the original failure.
  }
}

export async function createPhotoAction(
  formData: FormData,
): Promise<ActionResult<{ id: string }>> {
  const parsed = parsePhotoInput(formData);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? MESSAGES.invalidInput,
    };
  }

  const file = getSelectedFile(formData);
  if (!file) {
    return { ok: false, error: MESSAGES.fileRequired };
  }

  const fileError = getPhotoFileError(file);
  if (fileError) {
    return { ok: false, error: fileError };
  }

  const user = await getCurrentUser();
  if (!user) {
    return { ok: false, error: MESSAGES.session };
  }

  if (!readSupabaseEnv()) {
    return { ok: false, error: MESSAGES.config };
  }

  let pendingPath: string | null = null;

  try {
    const supabase = await createClient();
    const imagePath = getStoragePath(user.id, file);

    const { error: uploadError } = await supabase.storage
      .from(PHOTO_BUCKET)
      .upload(imagePath, file, { contentType: file.type, upsert: false });

    if (uploadError) {
      return { ok: false, error: MESSAGES.uploadFailed };
    }

    pendingPath = imagePath;

    const { data, error } = await supabase
      .from("photos")
      .insert({
        user_id: user.id,
        name: parsed.data.name,
        description: parsed.data.description,
        image_path: imagePath,
      })
      .select("id")
      .single<{ id: string }>();

    if (error || !data) {
      // Do not leave an orphaned object when the database insert fails.
      await supabase.storage.from(PHOTO_BUCKET).remove([imagePath]);
      pendingPath = null;
      return { ok: false, error: MESSAGES.saveFailed };
    }

    pendingPath = null;

    revalidatePath(ROUTES.home);
    revalidatePath(ROUTES.myPhotos);

    return { ok: true, data: { id: data.id } };
  } catch {
    if (pendingPath) {
      await removeUploadedObject(pendingPath);
    }
    return { ok: false, error: MESSAGES.generic };
  }
}

export async function updatePhotoAction(
  photoId: string,
  formData: FormData,
): Promise<ActionResult<{ id: string }>> {
  const id = photoIdSchema.safeParse(photoId);
  if (!id.success) {
    return { ok: false, error: MESSAGES.notFound };
  }

  const parsed = parsePhotoInput(formData);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? MESSAGES.invalidInput,
    };
  }

  const file = getSelectedFile(formData);
  if (file) {
    const fileError = getPhotoFileError(file);
    if (fileError) {
      return { ok: false, error: fileError };
    }
  }

  const user = await getCurrentUser();
  if (!user) {
    return { ok: false, error: MESSAGES.session };
  }

  if (!readSupabaseEnv()) {
    return { ok: false, error: MESSAGES.config };
  }

  let pendingPath: string | null = null;

  try {
    const supabase = await createClient();
    const { data: existing, error: readError } = await supabase
      .from("photos")
      .select("id, image_path")
      .eq("id", id.data)
      .eq("user_id", user.id)
      .maybeSingle<{ id: string; image_path: string }>();

    if (readError) {
      return { ok: false, error: MESSAGES.generic };
    }

    if (!existing) {
      return { ok: false, error: MESSAGES.notFound };
    }

    let newImagePath: string | null = null;

    if (file) {
      newImagePath = getStoragePath(user.id, file);
      const { error: uploadError } = await supabase.storage
        .from(PHOTO_BUCKET)
        .upload(newImagePath, file, {
          contentType: file.type,
          upsert: false,
        });

      if (uploadError) {
        return { ok: false, error: MESSAGES.uploadFailed };
      }

      pendingPath = newImagePath;
    }

    const updates = newImagePath
      ? {
          name: parsed.data.name,
          description: parsed.data.description,
          image_path: newImagePath,
        }
      : {
          name: parsed.data.name,
          description: parsed.data.description,
        };

    const { data: updated, error: updateError } = await supabase
      .from("photos")
      .update(updates)
      .eq("id", existing.id)
      .eq("user_id", user.id)
      .select("id")
      .maybeSingle<{ id: string }>();

    if (updateError || !updated) {
      if (pendingPath) {
        await supabase.storage.from(PHOTO_BUCKET).remove([pendingPath]);
        pendingPath = null;
      }
      return { ok: false, error: MESSAGES.saveFailed };
    }

    pendingPath = null;

    // Upload the replacement first, then remove the old object only after the
    // row points to the new file.
    if (newImagePath && existing.image_path !== newImagePath) {
      await supabase.storage.from(PHOTO_BUCKET).remove([existing.image_path]);
    }

    revalidatePath(ROUTES.home);
    revalidatePath(ROUTES.myPhotos);

    return { ok: true, data: { id: existing.id } };
  } catch {
    if (pendingPath) {
      await removeUploadedObject(pendingPath);
    }
    return { ok: false, error: MESSAGES.generic };
  }
}

export async function deletePhotoAction(
  photoId: string,
): Promise<ActionResult> {
  const id = photoIdSchema.safeParse(photoId);
  if (!id.success) {
    return { ok: false, error: MESSAGES.notFound };
  }

  const user = await getCurrentUser();
  if (!user) {
    return { ok: false, error: MESSAGES.session };
  }

  if (!readSupabaseEnv()) {
    return { ok: false, error: MESSAGES.config };
  }

  try {
    const supabase = await createClient();
    const { data: existing, error: readError } = await supabase
      .from("photos")
      .select("id, image_path")
      .eq("id", id.data)
      .eq("user_id", user.id)
      .maybeSingle<{ id: string; image_path: string }>();

    if (readError) {
      return { ok: false, error: MESSAGES.generic };
    }

    if (!existing) {
      return { ok: false, error: MESSAGES.notFound };
    }

    const { error: storageError } = await supabase.storage
      .from(PHOTO_BUCKET)
      .remove([existing.image_path]);

    if (storageError) {
      return { ok: false, error: MESSAGES.deleteFailed };
    }

    // Delete the object before the row so a Storage failure leaves the photo
    // intact and retryable. Deleting the row cascades its photo_likes.
    const { error: deleteError } = await supabase
      .from("photos")
      .delete()
      .eq("id", existing.id)
      .eq("user_id", user.id);

    if (deleteError) {
      return { ok: false, error: MESSAGES.deleteFailed };
    }

    revalidatePath(ROUTES.home);
    revalidatePath(ROUTES.myPhotos);

    return { ok: true, data: undefined };
  } catch {
    return { ok: false, error: MESSAGES.generic };
  }
}
