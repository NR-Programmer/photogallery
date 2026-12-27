export const APP_NAME = "PhotoGallery";

export const APP_DESCRIPTION =
  "Ruang berbagi foto yang tenang: unggah karya, telusuri galeri, dan beri apresiasi.";

export const ROUTES = {
  home: "/",
  login: "/login",
  register: "/register",
  forgotPassword: "/forgot-password",
  resetPassword: "/reset-password",
  upload: "/upload",
  myPhotos: "/my-photos",
} as const;

export const PROTECTED_ROUTES = [ROUTES.upload, ROUTES.myPhotos] as const;

export function isProtectedPath(pathname: string): boolean {
  return PROTECTED_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`),
  );
}

export const PHOTO_BUCKET = "photos";
export const GALLERY_PAGE_SIZE = 12;
export const MAX_PHOTO_SIZE_BYTES = 5 * 1024 * 1024;
export const PHOTO_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;
