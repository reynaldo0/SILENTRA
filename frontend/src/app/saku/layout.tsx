import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "SakuHarian — Catatan Pengeluaran & Anggaran Harian",
  description:
    "Catat pengeluaran harian, pantau anggaran bulanan, dan atur keuangan rumah tangga secara sederhana tanpa akun.",
};

export default function SakuLayout({ children }: { children: ReactNode }) {
  return children;
}
