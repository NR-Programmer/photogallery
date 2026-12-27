"use client";

import { HeartIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type LikeButtonProps = {
  photoId: string;
  photoName: string;
  likeCount: number;
  pending: boolean;
  onLike: (photoId: string) => void;
  appearance?: "card" | "detail";
  className?: string;
};

export function LikeButton({
  photoId,
  photoName,
  likeCount,
  pending,
  onLike,
  appearance = "card",
  className,
}: LikeButtonProps) {
  const isCard = appearance === "card";

  return (
    <Button
      type="button"
      variant={isCard ? "ghost" : "default"}
      size={isCard ? "sm" : "lg"}
      disabled={pending}
      aria-busy={pending}
      aria-label={
        isCard
          ? `Suka ${photoName}, ${likeCount} suka`
          : `Beri suka untuk ${photoName}, ${likeCount} suka`
      }
      onClick={() => onLike(photoId)}
      className={cn(
        isCard &&
          "relative z-20 -my-1 gap-1.5 px-2 text-muted-foreground hover:text-foreground",
        !isCard && "w-full",
        className,
      )}
    >
      <HeartIcon
        aria-hidden="true"
        className={cn(pending && "animate-pulse")}
      />
      {isCard ? (
        <span aria-hidden="true">{likeCount}</span>
      ) : (
        <>
          <span>{pending ? "Menyimpan..." : "Beri suka"}</span>
          <span aria-hidden="true" className="opacity-60">
            ·
          </span>
          <span>{likeCount}</span>
        </>
      )}
    </Button>
  );
}
