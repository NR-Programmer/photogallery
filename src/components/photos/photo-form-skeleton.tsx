import { Skeleton } from "@/components/ui/skeleton";

export function PhotoFormSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Memuat formulir foto"
      className="flex flex-col gap-5 rounded-xl bg-card p-6 md:gap-6 md:p-8"
    >
      <div className="flex flex-col gap-2">
        <Skeleton className="h-8 w-1/2" />
        <Skeleton className="h-4 w-4/5" />
      </div>
      <Skeleton className="aspect-[4/3] w-full rounded-xl" />
      <div className="flex flex-col gap-2">
        <Skeleton className="h-4 w-20" />
        <Skeleton className="h-11 w-full md:h-10" />
      </div>
      <div className="flex flex-col gap-2">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-28 w-full" />
      </div>
      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center">
        <Skeleton className="h-12 w-full sm:w-24" />
        <Skeleton className="h-12 w-full sm:w-40" />
      </div>
    </div>
  );
}
