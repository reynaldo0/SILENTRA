import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "DapurHarian — Resep Masakan Rumahan Nusantara",
  description:
    "Katalog resep masakan rumahan Nusantara yang praktis, mudah diikuti, dan hemat waktu tanpa pendaftaran akun.",
};

export default function SakuLayout({ children }: { children: ReactNode }) {
  return children;
}
