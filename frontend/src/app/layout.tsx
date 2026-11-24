import type { Metadata } from "next";
import {
  JetBrains_Mono,
  Newsreader,
  Plus_Jakarta_Sans,
} from "next/font/google";
import type { ReactNode } from "react";
import { QuickExitListener } from "@/components/stealth/QuickExitListener";
import { SurfaceGrain } from "@/components/ui/SurfaceGrain";
import { VaultAuthProvider } from "@/hooks/useVaultAuth";
import { VaultDataProvider } from "@/hooks/useVaultData";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

const newsreader = Newsreader({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-newsreader",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "SamarSafe — Brankas Bukti Digital & Pusat Pelaporan Aman",
    template: "%s",
  },
  description:
    "Brankas bukti digital terenkripsi AES-256, segel integritas SHA-256, dan pusat pelaporan terpandu untuk perlindungan penyintas KBG dan KBGO di Indonesia.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="id"
      className={`${plusJakartaSans.variable} ${newsreader.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen antialiased">
        <SurfaceGrain />
        <VaultAuthProvider>
          <VaultDataProvider>
            <QuickExitListener />
            {children}
          </VaultDataProvider>
        </VaultAuthProvider>
      </body>
    </html>
  );
}
