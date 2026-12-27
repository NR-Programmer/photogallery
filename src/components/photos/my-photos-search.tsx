import { Search } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ROUTES } from "@/constants/app";

export function MyPhotosSearch({ query }: { query: string }) {
  return (
    <form
      action={ROUTES.myPhotos}
      method="get"
      role="search"
      className="flex min-w-0 flex-1 items-center gap-2"
    >
      <div className="relative min-w-0 flex-1 sm:max-w-xs">
        <Search
          className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <Input
          id="photo-search"
          name="q"
          type="search"
          defaultValue={query}
          placeholder="Cari nama foto"
          aria-label="Cari nama foto"
          className="pl-9"
        />
      </div>
      <div className="flex shrink-0 items-center gap-1 sm:gap-2">
        <Button type="submit" variant="outline" className="px-3 sm:px-4">
          Cari
        </Button>
        {query ? (
          <Button asChild variant="ghost" className="px-3 sm:px-4">
            <Link href={ROUTES.myPhotos}>Hapus</Link>
          </Button>
        ) : null}
      </div>
    </form>
  );
}
