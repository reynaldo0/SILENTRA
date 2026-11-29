import type { Metadata } from "next";
import type { ReactNode } from "react";
import { QuickExitListener } from "@/components/stealth/QuickExitListener";
import { SurfaceGrain } from "@/components/ui/SurfaceGrain";
import { StealthModeProvider } from "@/hooks/useStealthMode";
import { VaultAuthProvider } from "@/hooks/useVaultAuth";
import { VaultDataProvider } from "@/hooks/useVaultData";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "SILENTRA — Brankas Bukti Digital & Pusat Pelaporan Aman",
    template: "%s",
  },
  description:
    "Brankas bukti digital terenkripsi AES-256, segel integritas SHA-256, dan pusat pelaporan terpandu untuk perlindungan penyintas KBG dan KBGO di Indonesia.",
  icons: {
    icon: "/logo.png",
    apple: "/logo.png",
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="id">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Courier+Prime:ital,wght@0,400;0,700;1,400&family=Newsreader:ital,opsz,wght@0,6..72,400..600;1,6..72,400..600&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
        />
      </head>
      <body className="min-h-screen antialiased">
        <SurfaceGrain />
        <StealthModeProvider>
          <VaultAuthProvider>
            <VaultDataProvider>
              <QuickExitListener />
              {children}
            </VaultDataProvider>
          </VaultAuthProvider>
        </StealthModeProvider>
      </body>
    </html>
  );
}
