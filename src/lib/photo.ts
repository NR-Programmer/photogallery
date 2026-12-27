import { PHOTO_BUCKET } from "@/constants/app";

const photoDateFormatter = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "Asia/Jakarta",
});

/** Builds the public Storage URL for a path stored in `photos.image_path`. */
export function buildPhotoPublicUrl(
  baseUrl: string,
  imagePath: string,
): string {
  const encodedPath = imagePath
    .split("/")
    .map((segment) => encodeURIComponent(segment))
    .join("/");

  return `${baseUrl.replace(/\/+$/, "")}/storage/v1/object/public/${PHOTO_BUCKET}/${encodedPath}`;
}

/** Formats an upload timestamp consistently across the gallery and tables. */
export function formatPhotoDate(value: string | Date): string {
  return photoDateFormatter.format(new Date(value));
}
