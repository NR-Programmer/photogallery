import { Suspense } from "react";

import { MobileBottomNav } from "@/components/layout/mobile-bottom-nav";
import { Skeleton } from "@/components/ui/skeleton";
import { getCurrentUser } from "@/features/auth/queries";

async function MobileNavContent() {
  const user = await getCurrentUser();

  return <MobileBottomNav user={user} />;
}

function MobileNavSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="mx-auto flex min-h-14 w-full max-w-lg items-center justify-around px-4"
    >
      <Skeleton className="h-8 w-14" />
      <Skeleton className="h-8 w-14" />
      <Skeleton className="h-8 w-14" />
      <Skeleton className="h-8 w-14" />
    </div>
  );
}

export function MobileNav() {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 bg-popover pb-[env(safe-area-inset-bottom)] md:hidden">
      <Suspense fallback={<MobileNavSkeleton />}>
        <MobileNavContent />
      </Suspense>
    </div>
  );
}
