"use client";

import { LoaderCircle, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { deletePhotoAction } from "@/features/photos/actions";

const NETWORK_ERROR =
  "Tidak dapat terhubung ke server. Periksa koneksi lalu coba lagi.";

type DeletePhotoDialogProps = {
  photoId: string;
  photoName: string;
  showLabel?: boolean;
};

export function DeletePhotoDialog({
  photoId,
  photoName,
  showLabel = false,
}: DeletePhotoDialogProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleDelete() {
    setPending(true);
    setError(null);

    try {
      const result = await deletePhotoAction(photoId);

      if (!result.ok) {
        setError(result.error);
        toast.error(result.error);
        return;
      }

      toast.success("Foto dihapus.");
      setOpen(false);
      router.refresh();
    } catch {
      setError(NETWORK_ERROR);
      toast.error(NETWORK_ERROR);
    } finally {
      setPending(false);
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (pending) {
          return;
        }

        setOpen(nextOpen);
        if (!nextOpen) {
          setError(null);
        }
      }}
    >
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          size={showLabel ? "sm" : "icon-sm"}
          aria-label={`Hapus ${photoName}`}
          title={showLabel ? undefined : "Hapus foto"}
          className={
            showLabel
              ? "text-muted-foreground hover:text-foreground"
              : undefined
          }
        >
          <Trash2 aria-hidden="true" />
          {showLabel ? <span>Hapus</span> : null}
        </Button>
      </DialogTrigger>
      <DialogContent showCloseButton={false}>
        <DialogHeader>
          <DialogTitle className="font-display text-3xl leading-none wrap-anywhere">
            Hapus foto ini?
          </DialogTitle>
          <DialogDescription className="leading-relaxed wrap-anywhere">
            “{photoName}” akan dihapus permanen beserta seluruh like-nya.
            Tindakan ini tidak dapat dibatalkan.
          </DialogDescription>
        </DialogHeader>

        {error ? (
          <p
            role="alert"
            className="border-l-2 border-destructive bg-destructive/10 px-4 py-3 text-sm text-foreground"
          >
            {error}
          </p>
        ) : null}

        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline" disabled={pending}>
              Batal
            </Button>
          </DialogClose>
          <Button
            type="button"
            variant="destructive"
            onClick={handleDelete}
            disabled={pending}
          >
            {pending ? (
              <>
                <LoaderCircle className="animate-spin" aria-hidden="true" />
                Menghapus...
              </>
            ) : (
              "Hapus foto"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
