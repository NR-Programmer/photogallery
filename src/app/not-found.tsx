import Link from "next/link";

import { Container } from "@/components/layout/container";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/constants/app";

export default function NotFound() {
  return (
    <main className="flex flex-1 items-center">
      <Container className="py-12 md:py-section">
        <p className="font-display text-[clamp(6rem,20vw,14rem)] leading-[0.8] text-primary">
          404
        </p>
        <h1 className="mt-6 font-display text-4xl sm:text-5xl">
          Halaman tidak ditemukan.
        </h1>
        <p className="mt-3 max-w-[42ch] text-base leading-relaxed text-muted-foreground sm:mt-4 sm:text-lg">
          Alamat yang kamu buka tidak ada atau sudah dipindahkan.
        </p>
        <Button asChild size="lg" className="mt-8">
          <Link href={ROUTES.home}>Kembali ke galeri</Link>
        </Button>
      </Container>
    </main>
  );
}
