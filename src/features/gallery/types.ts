export type GalleryPhoto = {
  id: string;
  name: string;
  description: string;
  imageUrl: string;
  createdAt: string;
  uploadedAtLabel: string;
  ownerName: string;
  likeCount: number;
};

export type GalleryPage = {
  photos: GalleryPhoto[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
};
