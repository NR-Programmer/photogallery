export type Profile = {
  id: string;
  fullName: string;
  createdAt: string;
  updatedAt: string;
};

export type Photo = {
  id: string;
  userId: string;
  name: string;
  description: string;
  imagePath: string;
  createdAt: string;
  updatedAt: string;
};

export type PhotoLike = {
  id: string;
  photoId: string;
  /** Null when the like came from a guest. */
  userId: string | null;
  createdAt: string;
};

/** Result shape for Server Actions and service functions. */
export type ActionResult<T = undefined> =
  { ok: true; data: T } | { ok: false; error: string };
