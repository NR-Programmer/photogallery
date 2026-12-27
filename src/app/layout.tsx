import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import { Toaster } from "sonner";

import { MobileNav } from "@/components/layout/mobile-nav";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { APP_DESCRIPTION, APP_NAME } from "@/constants/app";

import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  weight: "400",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: APP_NAME,
    template: `%s — ${APP_NAME}`,
  },
  description: APP_DESCRIPTION,
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      className={`${geistSans.variable} ${geistMono.variable} ${instrumentSerif.variable} h-full scroll-pb-[calc(3.5rem_+_env(safe-area-inset-bottom))] antialiased md:scroll-pb-0`}
    >
      <body className="flex min-h-full flex-col pb-[calc(3.5rem_+_env(safe-area-inset-bottom))] md:pb-0">
        <SiteHeader />
        {children}
        <SiteFooter />
        <MobileNav />
        <Toaster
          theme="dark"
          position="bottom-right"
          offset={{
            bottom: "calc(3.5rem + env(safe-area-inset-bottom) + 1rem)",
          }}
          mobileOffset={{
            bottom: "calc(3.5rem + env(safe-area-inset-bottom) + 1rem)",
          }}
          toastOptions={{
            style: {
              background: "var(--popover)",
              color: "var(--popover-foreground)",
              borderColor: "var(--border)",
            },
          }}
        />
      </body>
    </html>
  );
}
