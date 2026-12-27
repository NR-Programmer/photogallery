import Link from "next/link";

import { Container } from "@/components/layout/container";
import { APP_NAME, ROUTES } from "@/constants/app";

const footerLinks = [
  { href: ROUTES.home, label: "Galeri" },
  { href: ROUTES.upload, label: "Unggah" },
  { href: ROUTES.myPhotos, label: "Foto saya" },
];

export function SiteFooter() {
  return (
    <footer>
      <Container className="pt-12 md:pt-section">
        <div className="flex flex-col gap-2 text-sm text-muted-foreground sm:flex-row sm:items-end sm:justify-between">
          <p className="py-2">{APP_NAME} — ruang berbagi foto.</p>
          <nav aria-label="Navigasi footer" className="flex flex-wrap gap-x-6">
            {footerLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="inline-flex min-h-11 items-center transition-colors hover:text-foreground md:min-h-0"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
        <p
          aria-hidden="true"
          className="mt-6 font-display text-[clamp(4rem,16vw,13rem)] leading-[0.8] tracking-tight text-foreground/10 md:mt-10"
        >
          {APP_NAME}
        </p>
      </Container>
    </footer>
  );
}
