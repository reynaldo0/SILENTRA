"use client";

import { useEffect, useRef, useState } from "react";
import { AppIcons, ICON_STROKE_WIDTH } from "@/lib/icon-map";

interface DemoVariant {
  id: string;
  code: string;
  label: string;
  caption: string;
  pathD: string;
  annotations: Array<{ x: number; y: number; title: string; sub: string }>;
  facts: Array<{ label: string; value: string }>;
}

const VARIANTS: DemoVariant[] = [
  {
    id: "seal",
    code: "01",
    label: "Enkripsi AES-256",
    caption:
      "Begitu Anda mengunggah bukti, sistem langsung menguncinya dengan enkripsi AES-256 dan membuat sidik jari keaslian SHA-256 beserta waktu penyimpanan. Siapa pun tanpa kunci Anda tidak dapat membacanya, dan perubahan sekecil apa pun akan langsung terdeteksi.",
    pathD:
      "M 46 130 H 196 L 236 90 H 404 L 444 130 H 614 M 196 130 L 236 170 H 404 L 444 130 M 614 130 C 646 130 666 108 666 78 C 666 48 646 28 614 28 C 582 28 562 48 562 78 C 562 108 582 130 614 130 M 614 130 V 210 H 740",
    annotations: [
      { x: 46, y: 112, title: "01. BERKAS ASLI", sub: "FOTO · AUDIO · PDF" },
      { x: 248, y: 74, title: "02. ENKRIPSI AES-256", sub: "DIKUNCI & DIACAK PENUH" },
      { x: 248, y: 194, title: "03. SEGEL SHA-256", sub: "SIDIK JARI KEASLIAN" },
      { x: 616, y: 232, title: "04. BISA DICEK ULANG", sub: "TERBUKTI TIDAK DIUBAH" },
    ],
    facts: [
      { label: "PENGUNCIAN BERKAS", value: "ENKRIPSI AES-256" },
      { label: "BUKTI KEASLIAN", value: "SEGEL SHA-256 + WAKTU" },
      { label: "TAMPILAN PRATINJAU", value: "DISAMARKAN OTOMATIS" },
    ],
  },
  {
    id: "camouflage",
    code: "02",
    label: "Mode Penyamaran",
    caption:
      "Saat berada di sekitar orang lain, aktifkan layar penyamaran SakuHarian yang tampil seperti buku catatan belanja biasa. Cukup ketik PIN pribadi Anda di kolom pencarian atau klik ikon dompet 3 kali untuk kembali membuka brankas.",
    pathD:
      "M 46 196 H 210 V 88 H 430 V 196 H 586 L 634 128 H 740 M 210 142 H 430 M 586 196 L 634 196",
    annotations: [
      { x: 46, y: 180, title: "01. LAYAR PENYAMARAN", sub: "CATATAN HARIAN BIASA" },
      { x: 224, y: 72, title: "02. PINTU RAHASIA", sub: "PIN 6 DIGIT / KLIK 3X" },
      { x: 452, y: 180, title: "03. TANPA JEJAK", sub: "TIDAK TERSIMPAN DI HP" },
      { x: 626, y: 112, title: "04. BRANKAS AMAN", sub: "KUNCI OTOMATIS 10 MNT" },
    ],
    facts: [
      { label: "TAMPILAN PENYAMARAN", value: "SAKUHARIAN" },
      { label: "JEJAK DI PERANGKAT", value: "TIDAK MENINGGALKAN JEJAK" },
      { label: "KELUAR DARURAT", value: "TEKAN ESC 2 KALI" },
    ],
  },
  {
    id: "handoff",
    code: "03",
    label: "Kirim ke Pendamping",
    caption:
      "Ketika Anda sudah siap melapor, pilih sendiri berkas mana yang ingin dibagikan ke lembaga pendamping terverifikasi seperti SAPA 129, LBH APIK, UPTD PPA, atau SAFEnet — atau unduh ringkasan PDF untuk lapor mandiri.",
    pathD:
      "M 56 136 H 224 M 224 136 C 224 94 284 94 284 136 C 284 178 224 178 224 136 M 284 136 H 442 M 442 136 C 442 94 502 94 502 136 C 502 178 442 178 442 136 M 502 136 H 660 M 660 136 L 732 136",
    annotations: [
      { x: 56, y: 116, title: "01. TERKIRIM", sub: "ATAS IZIN PENYINTAS" },
      { x: 204, y: 76, title: "02. DITINJAU", sub: "STAF LEMBAGA RESMI" },
      { x: 416, y: 76, title: "03. PENDAMPINGAN", sub: "KONSELING & DUKUNGAN" },
      { x: 608, y: 116, title: "04. TINDAK LANJUT", sub: "PROSES HUKUM NYATA" },
    ],
    facts: [
      { label: "IZIN BERBAGI", value: "PILIH BERKAS SECARA SADAR" },
      { label: "LEMBAGA PENDAMPING", value: "SAPA 129 · LBH APIK · SAFENET" },
      { label: "KERAHASIAAN", value: "TERJAGA & TERENKRIPSI" },
    ],
  },
  {
    id: "revoke",
    code: "04",
    label: "Cabut Akses 1 Klik",
    caption:
      "Kapan pun Anda berubah pikiran atau merasa kurang nyaman, Anda dapat memutus izin baca lembaga pendamping dalam satu klik. Akses mereka langsung berhenti seketika, sementara berkas asli tetap aman di tangan Anda.",
    pathD:
      "M 56 134 H 346 L 372 78 L 404 190 L 434 134 H 520 M 546 106 L 594 162 M 594 106 L 546 162 M 620 134 H 736",
    annotations: [
      { x: 56, y: 114, title: "01. IZIN AKTIF", sub: "HANYA BERKAS TERPILIH" },
      { x: 312, y: 60, title: "02. CABUT AKSES", sub: "1 KLIK KAPAN SAJA" },
      { x: 520, y: 194, title: "03. LANGSUNG TERPUTUS", sub: "TIDAK BISA DIBUKA LAGI" },
      { x: 620, y: 114, title: "04. TETAP AMAN", sub: "MILIK PENYINTAS PENUH" },
    ],
    facts: [
      { label: "KENDALI PENUH", value: "CABUT AKSES 1 KLIK" },
      { label: "EFEK PENCABUTAN", value: "TERPUTUS SEKETIKA" },
      { label: "HAPUS BERKAS", value: "HAPUS PERMANEN KAPAN SAJA" },
    ],
  },
];

export function CryptographicDemoPanel() {
  const defaultVariant = VARIANTS[0]!;
  const [activeId, setActiveId] = useState<string>(defaultVariant.id);
  const [hasEntered, setHasEntered] = useState(false);
  const [previewRevealed, setPreviewRevealed] = useState(false);

  const panelRef = useRef<HTMLDivElement | null>(null);
  const pathRef = useRef<SVGPathElement | null>(null);

  const RevealIcon = AppIcons.reveal;
  const HideIcon = AppIcons.hide;

  const active: DemoVariant =
    VARIANTS.find((v) => v.id === activeId) ?? defaultVariant;

  // Observe scroll entry once
  useEffect(() => {
    const el = panelRef.current;
    if (!el) return;

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches) {
      setHasEntered(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setHasEntered(true);
          observer.disconnect();
        }
      },
      { threshold: 0.25 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Measure path with getTotalLength() and self-draw over ~1.9s on entry and variant switch
  useEffect(() => {
    const path = pathRef.current;
    if (!path) return;

    const length = path.getTotalLength();
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");

    if (mq.matches) {
      path.style.transition = "none";
      path.style.strokeDasharray = `${length}`;
      path.style.strokeDashoffset = "0";
      return;
    }

    path.style.transition = "none";
    path.style.strokeDasharray = `${length}`;
    path.style.strokeDashoffset = `${length}`;

    if (!hasEntered) return;

    // Force layout before transitioning strokeDashoffset to 0
    path.getBoundingClientRect();
    const raf = window.requestAnimationFrame(() => {
      path.style.transition =
        "stroke-dashoffset 1850ms cubic-bezier(0.22, 1, 0.36, 1)";
      path.style.strokeDashoffset = "0";
    });

    return () => window.cancelAnimationFrame(raf);
  }, [activeId, hasEntered]);

  return (
    <div ref={panelRef} className="space-y-6">
      {/* Variant Picker Buttons (aria-pressed, 0px radius) */}
      <div
        role="group"
        aria-label="Pilih tahap perlindungan SamarSafe"
        className="flex flex-wrap gap-2"
      >
        {VARIANTS.map((variant) => {
          const isSelected = variant.id === active.id;
          return (
            <button
              key={variant.id}
              type="button"
              aria-pressed={isSelected}
              onClick={() => setActiveId(variant.id)}
              className={`min-h-[42px] rounded-none border px-4 py-2 font-mono text-[11px] font-bold uppercase tracking-[0.08em] transition-colors cursor-pointer ${
                isSelected
                  ? "border-[var(--ink-blue)] text-[var(--ink-blue)] bg-[var(--paper)]"
                  : "border-[var(--hairline)] text-[var(--ink-secondary)] hover:border-[var(--ink)] hover:text-[var(--ink)] bg-transparent"
              }`}
            >
              <span className="mr-2 opacity-60">{variant.code}</span>
              {variant.label}
            </button>
          );
        })}
      </div>

      {/* Fixed Bordered Architectural Panel Holding Self-Drawing SVG Output */}
      <div className="border border-[var(--hairline-strong)] bg-[var(--paper-sheet)]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--hairline)] px-5 py-3">
          <span className="font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--ink-blue)]">
            TAHAP {active.code} — {active.label.toUpperCase()}
          </span>
          <span className="font-mono text-[11px] tracking-[0.06em] text-[var(--ink-muted)]">
            ALUR PERLINDUNGAN SAMARSAFE
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Self-drawing SVG Canvas */}
          <div className="p-5 sm:p-8 lg:col-span-8 lg:border-r lg:border-[var(--hairline)]">
            <svg
              viewBox="0 0 780 260"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              role="img"
              aria-label={`Diagram alur ${active.label}`}
              className="h-auto w-full"
            >
              {/* Faint archival architectural baseline grid */}
              <line
                x1="24"
                y1="130"
                x2="756"
                y2="130"
                stroke="#141C2B"
                strokeOpacity="0.09"
                strokeDasharray="4 4"
              />
              <line
                x1="24"
                y1="28"
                x2="756"
                y2="28"
                stroke="#141C2B"
                strokeOpacity="0.06"
              />
              <line
                x1="24"
                y1="238"
                x2="756"
                y2="238"
                stroke="#141C2B"
                strokeOpacity="0.06"
              />

              {/* Self-Drawing Primary Ink-Blue Output Path */}
              <path
                ref={pathRef}
                d={active.pathD}
                stroke="#2C4A8F"
                strokeWidth="2.1"
                strokeLinecap="square"
                strokeLinejoin="miter"
              />

              {/* Annotations */}
              {active.annotations.map((note) => (
                <g key={note.title}>
                  <text
                    x={note.x}
                    y={note.y}
                    fill="#141C2B"
                    fontFamily="var(--font-courier-prime), monospace"
                    fontSize="10.5"
                    fontWeight="700"
                    letterSpacing="0.8"
                  >
                    {note.title}
                  </text>
                  <text
                    x={note.x}
                    y={note.y + 14}
                    fill="#4A5364"
                    fontFamily="var(--font-courier-prime), monospace"
                    fontSize="9.5"
                    letterSpacing="0.5"
                  >
                    {note.sub}
                  </text>
                </g>
              ))}
            </svg>

            <p className="mt-4 border-t border-[var(--hairline)] pt-4 font-sans text-[14px] leading-[1.7] text-[var(--ink-secondary)]">
              {active.caption}
            </p>
          </div>

          {/* Interactive Blur Specimen (Right Rail) */}
          <div className="flex flex-col justify-between border-t border-[var(--hairline)] bg-[var(--paper)] p-5 lg:col-span-4 lg:border-t-0">
            <div>
              <div className="flex items-center justify-between border-b border-[var(--hairline)] pb-3">
                <span className="font-mono text-[10px] font-bold uppercase tracking-[0.09em] text-[var(--ink-blue)]">
                  EVD-2026-0041
                </span>
                <span className="font-mono text-[10px] uppercase tracking-[0.07em] text-[var(--verified-ink)]">
                  TERSEGEL · AES-256
                </span>
              </div>

              <div className="mt-4 flex items-center justify-between gap-2">
                <p className="truncate font-mono text-[11px] font-bold text-[var(--ink)]">
                  Screenshot_WA_Ancaman.png
                </p>
                <button
                  type="button"
                  onClick={() => setPreviewRevealed((prev) => !prev)}
                  aria-pressed={previewRevealed}
                  className="inline-flex min-h-[32px] shrink-0 items-center gap-1.5 rounded-none border border-[var(--hairline-strong)] px-2.5 font-mono text-[10px] font-bold uppercase tracking-[0.07em] text-[var(--ink)] hover:border-[var(--ink-blue)] hover:text-[var(--ink-blue)] cursor-pointer"
                >
                  {previewRevealed ? (
                    <>
                      <HideIcon
                        className="h-3 w-3"
                        strokeWidth={ICON_STROKE_WIDTH}
                      />
                      Samarkan
                    </>
                  ) : (
                    <>
                      <RevealIcon
                        className="h-3 w-3"
                        strokeWidth={ICON_STROKE_WIDTH}
                      />
                      Tampilkan
                    </>
                  )}
                </button>
              </div>

              <div
                data-revealed={previewRevealed ? "true" : "false"}
                className="evidence-blur mt-3 border border-[var(--hairline)] bg-[var(--paper-sheet)] p-3.5 font-sans text-[13px] leading-[1.65] text-[var(--ink-secondary)]"
              >
                <p className="font-semibold text-[var(--ink)]">
                  Pratinjau Disamarkan Otomatis
                </p>
                <p className="mt-1">
                  Konten sensitif selalu dibuat buram secara bawaan agar aman
                  dari tatapan sekitar dan menjaga kenyamanan Anda.
                </p>
              </div>
            </div>

            <div className="mt-5 border-t border-[var(--hairline)] pt-3.5 font-mono text-[10px] leading-[1.7] tracking-[0.05em]">
              <p className="text-[var(--ink-muted)]">SEGEL KEASLIAN SHA-256</p>
              <p className="mt-0.5 truncate text-[var(--ink)]">
                9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08
              </p>
              <p className="mt-1 text-[var(--ink-blue)]">
                TERCATAT 24 NOV 2026 · SIAP DIVERIFIKASI
              </p>
            </div>
          </div>
        </div>

        {/* Three Synchronized Facts Beneath the Demonstration */}
        <div className="grid grid-cols-1 divide-y divide-[var(--hairline)] border-t border-[var(--hairline)] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          {active.facts.map((fact) => (
            <div key={fact.label} className="px-5 py-4">
              <p className="font-mono text-[10px] uppercase tracking-[0.09em] text-[var(--ink-muted)]">
                {fact.label}
              </p>
              <p className="mt-1 font-mono text-[12px] font-bold tracking-[0.05em] text-[var(--ink)]">
                {fact.value}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
