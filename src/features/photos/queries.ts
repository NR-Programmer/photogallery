import { buildPhotoPublicUrl, formatPhotoDate } from "@/lib/photo";
import { readSupabaseEnv } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";
import type { ActionResult } from "@/types";

import type { MyPhoto } from "./types";

type MyPhotoRow = {
  id: string;
  name: string;
  description: string;
  image_path: string;
  created_at: string;
  photo_likes: { count: number }[] | null;
};

const CONFIG_ERROR =
  "Supabase belum dikonfigurasi. Hubungi pengelola aplikasi.";
const LOAD_ERROR = "Foto tidak dapat dimuat. Periksa koneksi lalu coba lagi.";

function getLikeCount(photoLikes: MyPhotoRow["photo_likes"]): number {
  const count = Number(photoLikes?.[0]?.count ?? 0);
  return Number.isFinite(count) ? count : 0;
}

function mapPhoto(row: MyPhotoRow, baseUrl: string): MyPhoto {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    imageUrl: buildPhotoPublicUrl(baseUrl, row.image_path),
    createdAt: row.created_at,
    uploadedAtLabel: formatPhotoDate(row.created_at),
    likeCount: getLikeCount(row.photo_likes),
  };
}

function escapeLikePattern(value: string): string {
  return value.replace(/[\\%_]/g, "\\$&");
}

/** Loads every photo owned by the signed-in user, newest first. */
export async function getMyPhotos(
  userId: string,
  search?: string,
): Promise<ActionResult<MyPhoto[]>> {
  const env = readSupabaseEnv();
  if (!env) {
    return { ok: false, error: CONFIG_ERROR };
  }

  try {
    const supabase = await createClient();
    let query = supabase
      .from("photos")
      .select(
        "id, name, description, image_path, created_at, photo_likes(count)",
      )
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .order("id", { ascending: false });

    const term = search?.trim();
    if (term) {
      query = query.ilike("name", `%${escapeLikePattern(term)}%`);
    }

    const { data, error } = await query.returns<MyPhotoRow[]>();

    if (error || !data) {
      return { ok: false, error: LOAD_ERROR };
    }

    return {
      ok: true,
      data: data.map((row) => mapPhoto(row, env.url)),
    };
  } catch {
    return { ok: false, error: LOAD_ERROR };
  }
}

/**
 * Loads one photo for the edit form. A missing row or a photo owned by someone
 * else returns `null` so the page can render the not-found state.
 */
export async function getPhotoForEdit(
  userId: string,
  photoId: string,
): Promise<ActionResult<MyPhoto | null>> {
  const env = readSupabaseEnv();
  if (!env) {
    return { ok: false, error: CONFIG_ERROR };
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("photos")
      .select(
        "id, name, description, image_path, created_at, photo_likes(count)",
      )
      .eq("id", photoId)
      .eq("user_id", userId)
      .maybeSingle<MyPhotoRow>();

    if (error) {
      return { ok: false, error: LOAD_ERROR };
    }

    if (!data) {
      return { ok: true, data: null };
    }

    return { ok: true, data: mapPhoto(data, env.url) };
  } catch {
    return { ok: false, error: LOAD_ERROR };
  }
}
