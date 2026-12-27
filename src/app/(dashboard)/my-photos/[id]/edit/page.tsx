import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { Container } from "@/components/layout/container";
import { PhotoForm } from "@/components/photos/photo-form";
import { PhotoFormSkeleton } from "@/components/photos/photo-form-skeleton";
import { PhotoErrorState } from "@/components/photos/my-photos-states";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ROUTES } from "@/constants/app";
import { requireUser } from "@/features/auth/queries";
import { getPhotoForEdit } from "@/features/photos/queries";
import { photoIdSchema } from "@/lib/validations/photo";

export const metadata: Metadata = {
  title: "Edit foto",
};

async function EditPhotoContent({
  params,
}: {
  params: PageProps<"/my-photos/[id]/edit">["params"];
}) {
  const user = await requireUser();
  const { id } = await params;

  if (!photoIdSchema.safeParse(id).success) {
    notFound();
  }

  const result = await getPhotoForEdit(user.id, id);

  if (!result.ok) {
    return (
      <PhotoErrorState
        title="Foto belum bisa dimuat."
        message={result.error}
        actionLabel="Kembali ke Foto saya"
      />
    );
  }

  if (!result.data) {
    notFound();
  }

  return (
    <div className="grid gap-8 md:grid-cols-12 md:gap-8">
      <div className="md:col-span-5">
        <Button asChild variant="ghost" size="sm" className="mb-4 -ml-3">
          <Link href={ROUTES.myPhotos}>Kembali ke Foto saya</Link>
        </Button>
        <h1 className="font-display text-5xl leading-[0.95] tracking-tight sm:text-6xl md:text-7xl">
          Edit foto.
        </h1>
        <p className="mt-4 max-w-[42ch] text-base leading-relaxed text-muted-foreground sm:mt-6 sm:text-lg">
          Sesuaikan nama, deskripsi, atau gambar foto yang sudah kamu unggah.
        </p>
      </div>

      <div className="md:col-span-6 md:col-start-7 md:self-start">
        <PhotoForm mode="edit" photo={result.data} />
      </div>
    </div>
  );
}

function EditPhotoSkeleton() {
  return (
    <div className="grid gap-8 md:grid-cols-12 md:gap-8">
      <div className="flex flex-col gap-5 md:col-span-5">
        <Skeleton className="h-11 w-40 md:h-9" />
        <Skeleton className="h-14 w-4/5 sm:h-16" />
        <Skeleton className="h-5 w-full max-w-xl" />
      </div>
      <div className="md:col-span-6 md:col-start-7">
        <PhotoFormSkeleton />
      </div>
    </div>
  );
}

export default function EditPhotoPage({
  params,
}: PageProps<"/my-photos/[id]/edit">) {
  return (
    <main className="flex-1">
      <Container className="py-8 md:py-section">
        <Suspense fallback={<EditPhotoSkeleton />}>
          <EditPhotoContent params={params} />
        </Suspense>
      </Container>
    </main>
  );
}
