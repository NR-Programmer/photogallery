"use server";

import { revalidatePath } from "next/cache";

import { ROUTES } from "@/constants/app";
import { readSupabaseEnv } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";
import { photoIdSchema } from "@/lib/validations/photo";
import type { ActionResult } from "@/types";

const MESSAGES = {
  config: "Supabase belum dikonfigurasi. Hubungi pengelola aplikasi.",
  invalidInput: "Foto tidak valid.",
  notFound: "Foto tidak ditemukan.",
  failed: "Like gagal disimpan. Periksa koneksi lalu coba lagi.",
} as const;

/**
 * Adds one like for the current visitor (guest or signed-in user) via the
 * security-definer RPC. Repeated clicks are allowed and are never a toggle.
 */
export async function likePhotoAction(
  photoId: string,
): Promise<ActionResult<{ id: string }>> {
  const parsed = photoIdSchema.safeParse(photoId);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? MESSAGES.invalidInput,
    };
  }

  if (!readSupabaseEnv()) {
    return { ok: false, error: MESSAGES.config };
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase.rpc("like_photo", {
      p_photo_id: parsed.data,
    });

    if (error) {
      if (error.code === "P0002" || error.message.includes("PHOTO_NOT_FOUND")) {
        return { ok: false, error: MESSAGES.notFound };
      }

      return { ok: false, error: MESSAGES.failed };
    }

    if (typeof data !== "string" || !data) {
      return { ok: false, error: MESSAGES.failed };
    }

    revalidatePath(ROUTES.home);
    return { ok: true, data: { id: data } };
  } catch {
    return { ok: false, error: MESSAGES.failed };
  }
}
