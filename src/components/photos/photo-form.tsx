"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ImagePlus, LoaderCircle } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type ChangeEvent } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { PHOTO_MIME_TYPES, ROUTES } from "@/constants/app";
import {
  createPhotoAction,
  updatePhotoAction,
} from "@/features/photos/actions";
import type { MyPhoto } from "@/features/photos/types";
import {
  getPhotoFileError,
  photoInputSchema,
  type PhotoInput,
} from "@/lib/validations/photo";

const NETWORK_ERROR =
  "Tidak dapat terhubung ke server. Periksa koneksi lalu coba lagi.";
const FILE_HINT_ID = "photo-file-hint";
const FILE_ERROR_ID = "photo-file-error";

type PhotoFormProps =
  { mode: "create"; photo?: undefined } | { mode: "edit"; photo: MyPhoto };

export function PhotoForm({ mode, photo }: PhotoFormProps) {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [objectUrl, setObjectUrl] = useState<string | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<PhotoInput>({
    resolver: zodResolver(photoInputSchema),
    defaultValues: {
      name: photo?.name ?? "",
      description: photo?.description ?? "",
    },
  });

  const previewUrl = objectUrl ?? photo?.imageUrl ?? null;
  const isEdit = mode === "edit";

  useEffect(() => {
    if (!objectUrl) {
      return;
    }

    return () => URL.revokeObjectURL(objectUrl);
  }, [objectUrl]);

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const selected = event.target.files?.[0];

    setFileError(null);
    setFile(null);
    setObjectUrl(null);

    if (!selected) {
      return;
    }

    const error = getPhotoFileError(selected);
    if (error) {
      setFileError(error);
      toast.error(error);
      event.target.value = "";
      return;
    }

    setFile(selected);
    setObjectUrl(URL.createObjectURL(selected));
  }

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    setFileError(null);

    if (!isEdit && !file) {
      setFileError("Pilih file foto.");
      toast.error("Pilih file foto.");
      return;
    }

    const formData = new FormData();
    formData.set("name", values.name);
    formData.set("description", values.description);

    if (file) {
      formData.set("image", file);
    }

    try {
      const result = isEdit
        ? await updatePhotoAction(photo.id, formData)
        : await createPhotoAction(formData);

      if (!result.ok) {
        setFormError(result.error);
        toast.error(result.error);
        return;
      }

      toast.success(
        isEdit ? "Perubahan foto disimpan." : "Foto berhasil diunggah.",
      );
      router.push(ROUTES.myPhotos);
    } catch {
      setFormError(NETWORK_ERROR);
      toast.error(NETWORK_ERROR);
    }
  });

  return (
    <form
      noValidate
      onSubmit={onSubmit}
      aria-busy={isSubmitting}
      className="flex flex-col gap-5 rounded-xl bg-card p-6 md:gap-6 md:p-8"
    >
      <div className="flex flex-col gap-2">
        <h2 className="font-display text-3xl leading-none">
          {isEdit ? "Perubahan foto" : "Detail foto"}
        </h2>
        <p className="text-sm leading-relaxed text-muted-foreground">
          {isEdit
            ? "Perbarui nama, deskripsi, atau gambar. Like dan tanggal unggah tetap dipertahankan."
            : "Satu foto, satu cerita. Lengkapi detailnya sebelum diunggah."}
        </p>
      </div>

      <div className="flex flex-col gap-2">
        <p className="text-sm font-medium">Foto</p>
        <label
          htmlFor="photo-file"
          className="group relative block aspect-[4/3] cursor-pointer overflow-hidden rounded-xl border border-dashed border-input bg-background transition-colors focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50 hover:border-ring/60"
        >
          {previewUrl ? (
            <Image
              src={previewUrl}
              alt={
                file
                  ? "Pratinjau foto yang dipilih"
                  : `Pratinjau ${photo?.name}`
              }
              fill
              unoptimized={Boolean(objectUrl)}
              sizes="(min-width: 768px) 40vw, 100vw"
              className="object-cover"
            />
          ) : (
            <span className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center">
              <ImagePlus
                className="size-8 text-muted-foreground"
                aria-hidden="true"
              />
              <span className="text-sm font-medium">Pilih foto</span>
              <span className="text-xs leading-relaxed text-muted-foreground">
                JPEG, PNG, atau WebP. Maksimal 5 MB.
              </span>
            </span>
          )}

          {previewUrl ? (
            <span className="absolute inset-x-0 bottom-0 bg-background/85 px-4 py-3 text-sm">
              Klik untuk mengganti foto
            </span>
          ) : null}

          <input
            id="photo-file"
            type="file"
            accept={PHOTO_MIME_TYPES.join(",")}
            className="sr-only"
            onChange={handleFileChange}
            disabled={isSubmitting}
            aria-invalid={Boolean(fileError)}
            aria-describedby={
              fileError ? `${FILE_HINT_ID} ${FILE_ERROR_ID}` : FILE_HINT_ID
            }
          />
        </label>
        <p
          id={FILE_HINT_ID}
          className="text-xs leading-relaxed wrap-anywhere text-muted-foreground"
        >
          {isEdit
            ? "Pilih file baru hanya jika ingin mengganti gambar."
            : "Pilih satu gambar dari perangkatmu."}
          {file ? ` File terpilih: ${file.name}.` : ""}
        </p>
        {fileError ? (
          <p
            id={FILE_ERROR_ID}
            role="alert"
            className="text-sm text-destructive"
          >
            {fileError}
          </p>
        ) : null}
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="photo-name">Nama foto</Label>
        <Input
          id="photo-name"
          type="text"
          placeholder="Misalnya: Senja di pelabuhan"
          maxLength={150}
          aria-invalid={Boolean(errors.name)}
          aria-describedby={errors.name ? "photo-name-error" : undefined}
          disabled={isSubmitting}
          {...register("name")}
        />
        {errors.name ? (
          <p id="photo-name-error" className="text-sm text-destructive">
            {errors.name.message}
          </p>
        ) : null}
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="photo-description">Deskripsi</Label>
        <Textarea
          id="photo-description"
          rows={5}
          placeholder="Ceritakan momen atau detail di balik foto ini."
          maxLength={1000}
          aria-invalid={Boolean(errors.description)}
          aria-describedby={
            errors.description ? "photo-description-error" : undefined
          }
          disabled={isSubmitting}
          {...register("description")}
        />
        {errors.description ? (
          <p id="photo-description-error" className="text-sm text-destructive">
            {errors.description.message}
          </p>
        ) : null}
      </div>

      {formError ? (
        <p
          role="alert"
          className="border-l-2 border-destructive bg-destructive/10 px-4 py-3 text-sm text-foreground"
        >
          {formError}
        </p>
      ) : null}

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center">
        <Button asChild variant="outline" size="lg">
          <Link href={ROUTES.myPhotos}>Batal</Link>
        </Button>
        <Button type="submit" size="lg" disabled={isSubmitting}>
          {isSubmitting ? (
            <>
              <LoaderCircle className="animate-spin" aria-hidden="true" />
              {isEdit ? "Menyimpan..." : "Mengunggah..."}
            </>
          ) : isEdit ? (
            "Simpan perubahan"
          ) : (
            "Unggah foto"
          )}
        </Button>
      </div>
    </form>
  );
}
