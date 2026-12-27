import { io } from "next/cache";

import { GALLERY_PAGE_SIZE } from "@/constants/app";
import { buildPhotoPublicUrl, formatPhotoDate } from "@/lib/photo";
import { readSupabaseEnv } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";
import type { ActionResult } from "@/types";

import type { GalleryPage, GalleryPhoto } from "./types";

type GalleryPhotoRow = {
  id: string;
  name: string;
  description: string;
  image_path: string;
  created_at: string;
  profiles: { full_name: string } | { full_name: string }[] | null;
  photo_likes: { count: number }[] | null;
};

function parsePage(raw: string | string[] | undefined): number {
  const value = Array.isArray(raw) ? raw[0] : raw;

  if (!value || !/^[1-9]\d*$/.test(value)) {
    return 1;
  }

  const page = Number(value);
  return Number.isSafeInteger(page) ? page : 1;
}

function getOwnerName(profiles: GalleryPhotoRow["profiles"]): string {
  const profile = Array.isArray(profiles) ? profiles[0] : profiles;
  const fullName = profile?.full_name?.trim();

  return fullName || "Pengguna";
}

function getLikeCount(photoLikes: GalleryPhotoRow["photo_likes"]): number {
  const count = Number(photoLikes?.[0]?.count ?? 0);
  return Number.isFinite(count) ? count : 0;
}

function mapPhoto(row: GalleryPhotoRow, baseUrl: string): GalleryPhoto {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    imageUrl: buildPhotoPublicUrl(baseUrl, row.image_path),
    createdAt: row.created_at,
    uploadedAtLabel: formatPhotoDate(row.created_at),
    ownerName: getOwnerName(row.profiles),
    likeCount: getLikeCount(row.photo_likes),
  };
}

/**
 * Loads one public gallery page, newest first, with owner names and like
 * counts aggregated in the same PostgREST request.
 */
export async function getGalleryPhotos(
  pageParam: string | string[] | undefined,
): Promise<ActionResult<GalleryPage>> {
  const page = parsePage(pageParam);

  // Keep Supabase session/clock work out of the static prerender shell.
  await io();

  const env = readSupabaseEnv();
  if (!env) {
    return {
      ok: false,
      error:
        "Supabase belum dikonfigurasi. Isi NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY di .env.local.",
    };
  }

  try {
    const supabase = await createClient();
    const from = (page - 1) * GALLERY_PAGE_SIZE;
    const to = from + GALLERY_PAGE_SIZE - 1;

    const { data, error, count } = await supabase
      .from("photos")
      .select(
        "id, name, description, image_path, created_at, profiles(full_name), photo_likes(count)",
        { count: "exact" },
      )
      .order("created_at", { ascending: false })
      .order("id", { ascending: false })
      .range(from, to)
      .returns<GalleryPhotoRow[]>();

    if (error) {
      // PostgREST answers 416 when the offset is past the last row. Treat that
      // as an empty page with the real total so the UI can explain it.
      if (error.code === "PGRST103") {
        const { count: fallbackTotal } = await supabase
          .from("photos")
          .select("id", { count: "exact", head: true });

        if (typeof fallbackTotal === "number" && fallbackTotal > 0) {
          return {
            ok: true,
            data: {
              photos: [],
              page,
              pageSize: GALLERY_PAGE_SIZE,
              total: fallbackTotal,
              totalPages: Math.ceil(fallbackTotal / GALLERY_PAGE_SIZE),
            },
          };
        }
      }

      return {
        ok: false,
        error: "Galeri tidak dapat dimuat. Periksa koneksi lalu coba lagi.",
      };
    }

    if (!data) {
      return {
        ok: false,
        error: "Galeri tidak dapat dimuat. Periksa koneksi lalu coba lagi.",
      };
    }

    const total = count ?? 0;

    return {
      ok: true,
      data: {
        photos: data.map((row) => mapPhoto(row, env.url)),
        page,
        pageSize: GALLERY_PAGE_SIZE,
        total,
        totalPages: Math.ceil(total / GALLERY_PAGE_SIZE),
      },
    };
  } catch {
    return {
      ok: false,
      error: "Galeri tidak dapat dimuat. Periksa koneksi lalu coba lagi.",
    };
  }
}
