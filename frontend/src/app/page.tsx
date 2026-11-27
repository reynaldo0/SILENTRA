"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CryptographicDemoPanel } from "@/components/editorial/CryptographicDemoPanel";
import {
  HeroBackdropIllustration,
  SectionIllustration,
} from "@/components/editorial/EditorialIllustrations";
import { EditorialWaveRibbon } from "@/components/editorial/EditorialWaveRibbon";
import { SpreadWordmark } from "@/components/editorial/SpreadWordmark";
import { TravellingSealArtifact } from "@/components/editorial/TravellingSealArtifact";
import { MitraLoginModal } from "@/components/stealth/MitraLoginModal";
import { SakuHarianView } from "@/components/stealth/SakuHarianView";
import { SecretUnlockModal } from "@/components/stealth/SecretUnlockModal";
import { QuickExitButton } from "@/components/vault/QuickExitButton";
import { useStealthMode } from "@/hooks/useStealthMode";
import { useVaultAuth } from "@/hooks/useVaultAuth";
import { AppIcons, ICON_STROKE_WIDTH } from "@/lib/icon-map";

const ARGUMENT_ROWS = [
  {
    label: "01 / BRANKAS BUKTI",
    description:
      "Tangkapan layar, rekaman suara, foto, dan dokumen Anda langsung dikunci dengan enkripsi AES-256 serta diberi segel keaslian SHA-256 sehingga isinya tidak dapat dibaca pihak luar maupun diubah tanpa terdeteksi.",
    value: "AES-256",
  },
  {
    label: "02 / CATATAN KRONOLOGI",
    description:
      "Panduan bertahap tiga langkah membantu Anda mencatat waktu, tempat, dan uraian kejadian dengan tenang lalu menghubungkannya langsung ke berkas bukti terkait.",
    value: "TERTAUT",
  },
  {
    label: "03 / PUSAT PELAPORAN",
    description:
      "Periksa kelengkapan berkas terlebih dahulu, lalu pilih mengirim rujukan ke lembaga pendamping terpercaya (SAPA 129, LBH APIK, UPTD PPA, SAFEnet) atau mengunduh berkas PDF siap lapor.",
    value: "2 JALUR",
  },
  {
    label: "04 / KENDALI PENUH",
    description:
      "Lembaga pendamping hanya melihat berkas yang Anda setujui. Kapan pun Anda merasa tidak nyaman, cabut akses lembaga dalam satu klik dan akses mereka langsung terhenti seketika.",
    value: "1 KLIK",
  },
] as const;

const MATERIAL_ROWS = [
  {
    label: "ENKRIPSI BERLAPIS AES-256",
    description:
      "Setiap file yang Anda unggah diacak menggunakan standar enkripsi AES-256 sebelum disimpan. Tanpa kunci akses Anda, berkas tidak dapat dibuka oleh siapa pun — bahkan oleh pengelola sistem sekalipun.",
    value: "TERKUNCI",
  },
  {
    label: "PRATINJAU DISAMARKAN OTOMATIS",
    description:
      "Seluruh foto dan dokumen sensitif selalu ditampilkan buram secara bawaan agar aman dari tatapan orang di sekitar dan menjaga kenyamanan emosional Anda.",
    value: "BURAM AMAN",
  },
  {
    label: "LAYAR KAMUFLASE HARIAN",
    description:
      "Mode penyamaran tampil sepenuhnya sebagai catatan pengeluaran harian biasa (SakuHarian). Ketik PIN pribadi Anda di kolom pencarian atau klik ikon dompet 3 kali untuk membuka brankas.",
    value: "SAKUHARIAN",
  },
  {
    label: "TANPA JEJAK DI PERANGKAT",
    description:
      "Tidak perlu mengunduh aplikasi apa pun. Sesi Anda tidak disimpan di riwayat perangkat dan otomatis terkunci kembali saat layar ditinggalkan.",
    value: "BERSIH",
  },
] as const;

const MEASUREMENT_ROWS = [
  {
    label: "STANDAR ENKRIPSI BUKTI",
    description:
      "Setiap foto, audio, dan dokumen dikunci dengan enkripsi standar keamanan tinggi sebelum tersimpan.",
    value: "AES-256",
  },
  {
    label: "SEGEL KEASLIAN BERKAS",
    description:
      "Sidik jari keaslian SHA-256 dan catatan waktu resmi untuk membuktikan berkas tidak pernah diubah.",
    value: "SHA-256",
  },
  {
    label: "JEJAK DI PERANGKAT ANDA",
    description:
      "Tidak ada file bukti atau data sesi yang tertinggal di penyimpanan browser setelah Anda keluar.",
    value: "TANPA JEJAK",
  },
  {
    label: "KUNCI OTOMATIS BRANKAS",
    description:
      "Brankas otomatis mengunci diri dan beralih ke layar penyamaran jika tidak ada aktivitas.",
    value: "10 MENIT",
  },
  {
    label: "KELUAR CEPAT DARURAT",
    description:
      "Tekan tombol ESC dua kali atau klik Keluar Cepat untuk menutup sesi dan berpindah halaman seketika.",
    value: "SEKEJAP",
  },
  {
    label: "PENCABUTAN AKSES LEMBAGA",
    description:
      "Anda berhak memutus izin baca lembaga pendamping kapan saja tanpa perlu persetujuan pihak lain.",
    value: "1 KLIK",
  },
] as const;

export default function SamarSafeLandingPage() {
  const router = useRouter();
  const { session } = useVaultAuth();
  const { isCamouflageActive, activateCamouflage, deactivateCamouflage } =
    useStealthMode();
  const [isUnlockOpen, setIsUnlockOpen] = useState(false);
  const [isMitraLoginOpen, setIsMitraLoginOpen] = useState(false);

  const ArrowRightIcon = AppIcons.arrowRight;

  // One-shot entry reveals scoped to js-motion (only when prefers-reduced-motion is not set)
  useEffect(() => {
    if (isCamouflageActive) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches) return;

    document.documentElement.classList.add("js-motion");
    const targets = Array.from(
      document.querySelectorAll<HTMLElement>("[data-reveal]"),
    );

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.setAttribute("data-reveal", "visible");
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.14 },
    );

    targets.forEach((el) => observer.observe(el));

    return () => {
      observer.disconnect();
      document.documentElement.classList.remove("js-motion");
    };
  }, [isCamouflageActive]);

  if (isCamouflageActive) {
    return <SakuHarianView onExitCamouflage={deactivateCamouflage} />;
  }

  const handleOpenSurvivorVault = () => {
    if (session.isAuthenticated && session.role === "SURVIVOR") {
      router.push("/vault");
      return;
    }
    setIsUnlockOpen(true);
  };

  const handleOpenMitraPortal = () => {
    if (
      session.isAuthenticated &&
      (session.role === "CASE_WORKER" || session.role === "SYSTEM_ADMIN")
    ) {
      router.push("/mitra/dashboard");
      return;
    }
    setIsMitraLoginOpen(true);
  };

  return (
    <div className="min-h-screen bg-[var(--paper)] text-[var(--ink)]">
      {/* Fixed 58px Translucent 60-30-10 Navigation */}
      <header className="fixed inset-x-0 top-0 z-40 h-[58px] border-b border-[var(--hairline)] bg-white/92 backdrop-blur-[12px]">
        <div className="mx-auto flex h-full max-w-[1280px] items-center justify-between gap-4 px-5 sm:px-8 lg:px-12">
          <Link
            href="/"
            className="font-serif text-[19px] font-semibold tracking-[-0.01em] text-[var(--ink)]"
          >
            SamarSafe<span className="text-[var(--cyan)]">.</span>
          </Link>

          <nav
            aria-label="Navigasi utama"
            className="hidden items-center gap-8 md:flex"
          >
            <a
              href="#cara-kerja"
              className="font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--ink-secondary)] transition-colors hover:text-[var(--ink-blue)]"
            >
              Cara Kerja
            </a>
            <a
              href="#demonstrasi"
              className="font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--ink-secondary)] transition-colors hover:text-[var(--ink-blue)]"
            >
              Keamanan
            </a>
            <a
              href="#jaminan"
              className="font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--ink-secondary)] transition-colors hover:text-[var(--ink-blue)]"
            >
              Jaminan
            </a>
            <Link
              href="/verify"
              className="font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--ink-secondary)] transition-colors hover:text-[var(--ink-blue)]"
            >
              Cek Keaslian
            </Link>
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={activateCamouflage}
              className="hidden min-h-[38px] items-center rounded-none border border-[var(--hairline-strong)] px-3.5 font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--ink)] transition-colors hover:border-[var(--ink-blue)] hover:text-[var(--ink-blue)] sm:inline-flex cursor-pointer"
            >
              Mode Penyamaran
            </button>
            <QuickExitButton compact />
          </div>
        </div>
      </header>

      {/* Single Travelling Archival Seal Cut-Out Across Early Sections */}
      <TravellingSealArtifact />

      <main className="pt-[58px]">
        {/* 01 · HERO SECTION (Secondary Stationery Ground #E5DED0) */}
        <section className="relative flex min-h-[calc(100svh-58px)] flex-col overflow-hidden bg-[var(--paper-deep)]">
          <HeroBackdropIllustration />
          <div className="mx-auto flex w-full max-w-[1280px] flex-1 flex-col px-5 pt-12 sm:px-8 sm:pt-16 lg:px-12 lg:pt-20">
            {/* Copy block <= 46vw on desktop */}
            <div className="relative z-30 max-w-2xl lg:max-w-[46vw]">
              <p className="inline-flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-[0.09em] text-[var(--cyan-ink)]">
                <span className="inline-block h-2 w-2 bg-[var(--cyan)]" aria-hidden="true" />
                RUANG AMAN PENYINTAS · BRANKAS BUKTI TERENKRIPSI
              </p>

              <h1
                className="mt-5 font-serif font-medium leading-[1.18] tracking-[-0.01em] text-[var(--ink)]"
                style={{ fontSize: "clamp(34px, 4.4vw, 62px)" }}
              >
                Simpan bukti kejadian dengan aman dan melapor{" "}
                <span className="border-b-[3px] border-[var(--cyan)] pb-0.5 text-[var(--ink)]">
                  tanpa meninggalkan jejak
                </span>
                .
              </h1>

              <p className="mt-6 max-w-xl font-sans text-[15px] leading-[1.75] text-[var(--ink-secondary)]">
                Setiap berkas Anda langsung dikunci dengan enkripsi{" "}
                <strong className="font-semibold text-[var(--ink)]">
                  AES-256
                </strong>{" "}
                dan diberi segel keaslian{" "}
                <strong className="font-semibold text-[var(--ink)]">
                  SHA-256
                </strong>{" "}
                agar tidak dapat diintip maupun diubah oleh siapa pun — tanpa
                perlu mengunduh aplikasi, lengkap dengan layar penyamaran dan
                tombol keluar cepat.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleOpenSurvivorVault}
                  className="inline-flex min-h-[46px] items-center justify-center gap-2.5 rounded-none border border-[var(--ink)] bg-[var(--ink)] px-6 font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--paper)] transition-colors hover:bg-[#222D42] cursor-pointer"
                >
                  Mulai Amankan Bukti
                  <ArrowRightIcon
                    className="h-3.5 w-3.5"
                    strokeWidth={ICON_STROKE_WIDTH}
                  />
                </button>

                <button
                  type="button"
                  onClick={activateCamouflage}
                  className="inline-flex min-h-[46px] items-center justify-center rounded-none border border-[var(--hairline-strong)] bg-transparent px-5 font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--ink)] transition-colors hover:border-[var(--ink-blue)] hover:text-[var(--ink-blue)] cursor-pointer"
                >
                  Buka Mode Penyamaran
                </button>
              </div>
            </div>

            {/* Hairline-Topped Specifications Strip (margin-top: auto) */}
            <div className="relative z-30 mt-auto pt-12 pb-5">
              <div className="grid grid-cols-2 gap-4 border-t border-[var(--hairline)] pt-4 sm:grid-cols-4">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.09em] text-[var(--ink-muted)]">
                    ENKRIPSI BERKAS
                  </p>
                  <p className="mt-1 font-mono text-[12px] font-bold tracking-[0.05em] text-[var(--ink)]">
                    AES-256 TERKUNCI
                  </p>
                </div>
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.09em] text-[var(--ink-muted)]">
                    SEGEL KEASLIAN
                  </p>
                  <p className="mt-1 font-mono text-[12px] font-bold tracking-[0.05em] text-[var(--ink-blue)]">
                    SHA-256 RESMI
                  </p>
                </div>
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.09em] text-[var(--ink-muted)]">
                    JEJAK PERANGKAT
                  </p>
                  <p className="mt-1 font-mono text-[12px] font-bold tracking-[0.05em] text-[var(--ink)]">
                    TANPA JEJAK
                  </p>
                </div>
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.09em] text-[var(--ink-muted)]">
                    KELUAR DARURAT
                  </p>
                  <p className="mt-1 font-mono text-[12px] font-bold tracking-[0.05em] text-[var(--ink)]">
                    TEKAN ESC 2 KALI
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Full-Width Cropped Spread Wordmark Across Hero Foot */}
          <SpreadWordmark scrollReactive />
        </section>

        <EditorialWaveRibbon fromBg="#F3F8FC" toBg="#FFFFFF" variant="contour" />

        {/* 02 · ARGUMENT SECTION (Two-Column Editorial on #EFE9DD) */}
        <section
          id="cara-kerja"
          className="relative z-30 bg-[var(--paper)] py-20 sm:py-28"
        >
          <div className="mx-auto grid max-w-[1280px] grid-cols-1 gap-12 px-5 sm:px-8 lg:grid-cols-12 lg:gap-16 lg:px-12">
            <div className="lg:col-span-5" data-reveal="">
              <p className="font-mono text-[11px] font-bold uppercase tracking-[0.09em] text-[var(--ink-blue)]">
                01 · ALUR PERLINDUNGAN
              </p>
              <h2
                className="mt-4 font-serif font-medium leading-[1.2] tracking-[-0.01em] text-[var(--ink)]"
                style={{ fontSize: "clamp(28px, 3.2vw, 44px)" }}
              >
                Empat tahap tenang dari pengamanan bukti hingga{" "}
                <span className="text-[var(--ink-blue)]">
                  pendampingan hukum nyata
                </span>
                .
              </h2>
              <p className="mt-5 max-w-md font-sans text-[15px] leading-[1.75] text-[var(--ink-secondary)]">
                Anda memegang kendali penuh atas setiap berkas, catatan
                kejadian, dan keputusan melapor — tanpa tekanan, tanpa
                instalasi aplikasi, dan tanpa meninggalkan riwayat di perangkat.
              </p>
              <SectionIllustration kind="shield-layers" />
            </div>

            <div className="lg:col-span-7" data-reveal="">
              <div className="border-t border-[var(--hairline)]">
                {ARGUMENT_ROWS.map((row) => (
                  <div
                    key={row.label}
                    className="grid grid-cols-1 gap-2 border-b border-[var(--hairline)] py-6 sm:grid-cols-12 sm:items-baseline sm:gap-4"
                  >
                    <p className="font-mono text-[12px] font-bold uppercase tracking-[0.06em] text-[var(--ink-blue)] sm:col-span-4">
                      {row.label}
                    </p>
                    <p className="font-sans text-[14px] leading-[1.7] text-[var(--ink-secondary)] sm:col-span-6">
                      {row.description}
                    </p>
                    <p className="font-mono text-[12px] font-bold tracking-[0.05em] text-[var(--ink)] tabular-nums sm:col-span-2 sm:text-right">
                      {row.value}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <EditorialWaveRibbon fromBg="#FFFFFF" toBg="#F3F8FC" variant="ribbon" />

        {/* 03 · SELF-DRAWING DEMONSTRATION SECTION (#E5DED0) */}
        <section
          id="demonstrasi"
          className="relative z-30 bg-[var(--paper-deep)] py-20 sm:py-28"
        >
          <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
            <div
              className="mb-10 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between"
              data-reveal=""
            >
              <div className="max-w-2xl">
                <p className="font-mono text-[11px] font-bold uppercase tracking-[0.09em] text-[var(--ink-blue)]">
                  02 · CARA ENKRIPSI &amp; PERLINDUNGAN BEKERJA
                </p>
                <h2
                  className="mt-3 font-serif font-medium leading-[1.2] tracking-[-0.01em] text-[var(--ink)]"
                  style={{ fontSize: "clamp(28px, 3.2vw, 44px)" }}
                >
                  Bagaimana berkas Anda dikunci, disamarkan, dan{" "}
                  <span className="text-[var(--ink-blue)]">
                    dijaga keasliannya
                  </span>
                  .
                </h2>
              </div>
              <p className="max-w-sm font-sans text-[14px] leading-[1.7] text-[var(--ink-secondary)]">
                Pilih satu dari empat tahap di bawah untuk melihat bagaimana
                enkripsi AES-256 dan perlindungan privasi menjaga setiap berkas
                Anda.
              </p>
            </div>

            <div data-reveal="">
              <CryptographicDemoPanel />
            </div>
          </div>
        </section>

        <EditorialWaveRibbon
          fromBg="#F3F8FC"
          toBg="#FFFFFF"
          variant="topographic"
        />

        {/* 04 · MATERIAL & SAFETY CRAFT SECTION (#EFE9DD) */}
        <section
          id="perlindungan"
          className="relative z-30 bg-[var(--paper)] py-20 sm:py-28"
        >
          <div className="mx-auto grid max-w-[1280px] grid-cols-1 gap-12 px-5 sm:px-8 lg:grid-cols-12 lg:gap-16 lg:px-12">
            <div className="lg:col-span-5" data-reveal="">
              <p className="font-mono text-[11px] font-bold uppercase tracking-[0.09em] text-[var(--ink-blue)]">
                03 · LAPISAN KEAMANAN &amp; PRIVASI
              </p>
              <h2
                className="mt-4 font-serif font-medium leading-[1.2] tracking-[-0.01em] text-[var(--ink)]"
                style={{ fontSize: "clamp(28px, 3.2vw, 44px)" }}
              >
                Dirancang untuk melindungi Anda saat{" "}
                <span className="text-[var(--ink-blue)]">
                  situasi paling genting
                </span>
                .
              </h2>
              <p className="mt-5 max-w-md font-sans text-[15px] leading-[1.75] text-[var(--ink-secondary)]">
                Mulai dari enkripsi AES-256 yang tidak dapat ditembus hingga
                layar penyamaran catatan belanja harian — setiap detail dibuat
                agar perangkat Anda tetap aman bila diperiksa sewaktu-waktu.
              </p>
              <SectionIllustration kind="camouflage-veil" />
            </div>

            <div className="lg:col-span-7" data-reveal="">
              <div className="border-t border-[var(--hairline)]">
                {MATERIAL_ROWS.map((row) => (
                  <div
                    key={row.label}
                    className="grid grid-cols-1 gap-2 border-b border-[var(--hairline)] py-6 sm:grid-cols-12 sm:items-baseline sm:gap-4"
                  >
                    <p className="font-mono text-[12px] font-bold uppercase tracking-[0.06em] text-[var(--ink-blue)] sm:col-span-4">
                      {row.label}
                    </p>
                    <p className="font-sans text-[14px] leading-[1.7] text-[var(--ink-secondary)] sm:col-span-6">
                      {row.description}
                    </p>
                    <p className="font-mono text-[12px] font-bold tracking-[0.05em] text-[var(--ink)] tabular-nums sm:col-span-2 sm:text-right">
                      {row.value}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <EditorialWaveRibbon
          fromBg="#FFFFFF"
          toBg="#F3F8FC"
          variant="contour"
          flip
        />

        {/* 05 · MEASUREMENTS & PANEL EVALUASI JURI (#E5DED0) */}
        <section
          id="jaminan"
          className="relative z-30 bg-[var(--paper-deep)] py-20 sm:py-28"
        >
          <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
            {/* Single-Column Hairline-Ruled Measurements + Crest Ornament */}
            <div
              className="flex flex-col justify-between gap-10 lg:flex-row lg:items-start"
              data-reveal=""
            >
              <div className="max-w-4xl flex-1">
                <p className="font-mono text-[11px] font-bold uppercase tracking-[0.09em] text-[var(--ink-blue)]">
                  04 · JAMINAN KEAMANAN
                </p>
                <h2
                  className="mt-3 font-serif font-medium leading-[1.2] tracking-[-0.01em] text-[var(--ink)]"
                  style={{ fontSize: "clamp(28px, 3.2vw, 42px)" }}
                >
                  Standar perlindungan yang dapat{" "}
                  <span className="text-[var(--ink-blue)]">
                    Anda buktikan sendiri
                  </span>
                  .
                </h2>

                <div className="mt-10 border-t border-[var(--hairline)]">
                  {MEASUREMENT_ROWS.map((row) => (
                    <div
                      key={row.label}
                      className="grid grid-cols-1 gap-1.5 border-b border-[var(--hairline)] py-4 sm:grid-cols-12 sm:items-baseline sm:gap-4"
                    >
                      <p className="font-mono text-[12px] font-bold uppercase tracking-[0.06em] text-[var(--ink)] sm:col-span-4">
                        {row.label}
                      </p>
                      <p className="font-sans text-[14px] leading-[1.65] text-[var(--ink-secondary)] sm:col-span-6">
                        {row.description}
                      </p>
                      <p className="font-mono text-[12px] font-bold tracking-[0.06em] text-[var(--ink-blue)] tabular-nums sm:col-span-2 sm:text-right">
                        {row.value}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-2">
                <SectionIllustration kind="seal-crest" />
              </div>
            </div>

            {/* Panel Evaluasi Juri — SEVENT X (Hairline Ledger, Zero Slop) */}
            <div
              className="mt-20 border border-[var(--hairline-strong)] bg-[var(--paper-sheet)]"
              data-reveal=""
            >
              <div className="flex flex-col gap-3 border-b border-[var(--hairline)] px-6 py-5 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="font-mono text-[11px] font-bold uppercase tracking-[0.09em] text-[var(--ink-blue)]">
                    PANEL UJI COBA CEPAT — SEVENT X
                  </p>
                  <h3 className="mt-1.5 font-serif text-2xl font-medium tracking-[-0.01em] text-[var(--ink)] sm:text-3xl">
                    Coba langsung seluruh fitur SamarSafe
                  </h3>
                </div>
                <div className="border border-[var(--hairline-strong)] px-3.5 py-2 font-mono text-[11px] font-bold tracking-[0.07em] text-[var(--ink)]">
                  KODE RUJUKAN: <span className="text-[var(--ink-blue)]">SEVENTX2026</span>
                </div>
              </div>

              <div className="grid grid-cols-1 divide-y divide-[var(--hairline)] sm:grid-cols-2 lg:grid-cols-4 lg:divide-x lg:divide-y-0">
                <button
                  type="button"
                  onClick={handleOpenSurvivorVault}
                  className="group flex flex-col justify-between p-6 text-left transition-colors hover:bg-[var(--paper)] cursor-pointer"
                >
                  <div>
                    <p className="font-mono text-[10px] font-bold uppercase tracking-[0.09em] text-[var(--ink-blue)]">
                      01 · PENYINTAS
                    </p>
                    <p className="mt-2.5 font-serif text-xl font-medium text-[var(--ink)]">
                      Brankas Penyintas
                    </p>
                    <p className="mt-2 font-sans text-[13px] leading-[1.65] text-[var(--ink-secondary)]">
                      Masuk dengan alias &amp; PIN pribadi untuk membuka brankas
                      terenkripsi AES-256.
                    </p>
                  </div>
                  <span className="mt-6 inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--ink-blue)]">
                    Buka Brankas
                    <ArrowRightIcon
                      className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1"
                      strokeWidth={ICON_STROKE_WIDTH}
                    />
                  </span>
                </button>

                <button
                  type="button"
                  onClick={activateCamouflage}
                  className="group flex flex-col justify-between p-6 text-left transition-colors hover:bg-[var(--paper)] cursor-pointer"
                >
                  <div>
                    <p className="font-mono text-[10px] font-bold uppercase tracking-[0.09em] text-[var(--ink-blue)]">
                      02 · PENYAMARAN
                    </p>
                    <p className="mt-2.5 font-serif text-xl font-medium text-[var(--ink)]">
                      Mode SakuHarian
                    </p>
                    <p className="mt-2 font-sans text-[13px] leading-[1.65] text-[var(--ink-secondary)]">
                      Layar catatan pengeluaran harian di URL utama. Ketik
                      882910 di pencarian, atau klik 3x logo SakuHarian di kiri
                      atas untuk kembali.
                    </p>
                  </div>
                  <span className="mt-6 inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--ink-blue)]">
                    Aktifkan Penyamaran
                    <ArrowRightIcon
                      className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1"
                      strokeWidth={ICON_STROKE_WIDTH}
                    />
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handleOpenMitraPortal}
                  className="group flex flex-col justify-between p-6 text-left transition-colors hover:bg-[var(--paper)] cursor-pointer"
                >
                  <div>
                    <p className="font-mono text-[10px] font-bold uppercase tracking-[0.09em] text-[var(--ink-blue)]">
                      03 · PENDAMPING
                    </p>
                    <p className="mt-2.5 font-serif text-xl font-medium text-[var(--ink)]">
                      Portal Lembaga Mitra
                    </p>
                    <p className="mt-2 font-sans text-[13px] leading-[1.65] text-[var(--ink-secondary)]">
                      Masuk khusus staf LBH APIK, SAFEnet, UPTD PPA, dan
                      supervisor layanan.
                    </p>
                  </div>
                  <span className="mt-6 inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--ink-blue)]">
                    Masuk Portal Mitra
                    <ArrowRightIcon
                      className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1"
                      strokeWidth={ICON_STROKE_WIDTH}
                    />
                  </span>
                </button>

                <Link
                  href="/verify"
                  className="group flex flex-col justify-between p-6 text-left transition-colors hover:bg-[var(--paper)]"
                >
                  <div>
                    <p className="font-mono text-[10px] font-bold uppercase tracking-[0.09em] text-[var(--ink-blue)]">
                      04 · PEMERIKSAAN
                    </p>
                    <p className="mt-2.5 font-serif text-xl font-medium text-[var(--ink)]">
                      Cek Keaslian SHA-256
                    </p>
                    <p className="mt-2 font-sans text-[13px] leading-[1.65] text-[var(--ink-secondary)]">
                      Pastikan salinan file bukti masih asli dan utuh tanpa perlu
                      login.
                    </p>
                  </div>
                  <span className="mt-6 inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--ink-blue)]">
                    Cek Keaslian
                    <ArrowRightIcon
                      className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1"
                      strokeWidth={ICON_STROKE_WIDTH}
                    />
                  </span>
                </Link>
              </div>
            </div>
          </div>
        </section>

        <EditorialWaveRibbon
          fromBg="#F3F8FC"
          toBg="#FFFFFF"
          variant="ribbon"
          flip
        />

        {/* 06 · CLOSE SECTION WITH CROPPED FULL-WIDTH WORDMARK (#EFE9DD) */}
        <footer className="relative z-30 overflow-hidden bg-[var(--paper)] pt-16 sm:pt-24">
          <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
            <div className="flex flex-col justify-between gap-10 pb-14 lg:flex-row lg:items-end">
              <div className="max-w-xl">
                <h2
                  className="font-serif font-medium leading-[1.18] tracking-[-0.01em] text-[var(--ink)]"
                  style={{ fontSize: "clamp(30px, 3.6vw, 50px)" }}
                >
                  Amankan bukti hari ini, melapor saat Anda{" "}
                  <span className="text-[var(--ink-blue)]">
                    benar-benar siap
                  </span>
                  .
                </h2>
                <p className="mt-5 font-mono text-[11px] leading-[1.8] tracking-[0.07em] text-[var(--ink-muted)]">
                  LAYANAN DARURAT 24 JAM · SAPA 129 (08111-129-129) · POLRI 110
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleOpenSurvivorVault}
                  className="inline-flex min-h-[46px] items-center justify-center rounded-none border border-[var(--ink)] bg-[var(--ink)] px-6 font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--paper)] transition-colors hover:bg-[#222D42] cursor-pointer"
                >
                  Buka Brankas
                </button>
                <Link
                  href="/verify"
                  className="inline-flex min-h-[46px] items-center justify-center rounded-none border border-[var(--hairline-strong)] px-5 font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--ink)] transition-colors hover:border-[var(--ink-blue)] hover:text-[var(--ink-blue)]"
                >
                  Cek Keaslian SHA-256
                </Link>
              </div>
            </div>

            <div className="flex flex-col gap-2 border-t border-[var(--hairline)] py-5 font-mono text-[11px] tracking-[0.06em] text-[var(--ink-muted)] sm:flex-row sm:items-center sm:justify-between">
              <p>
                SAMARSAFE — BRANKAS BUKTI DIGITAL TERENKRIPSI &amp; RUJUKAN
                PENDAMPINGAN AMAN
              </p>
              <p>ENKRIPSI AES-256 · SEGEL SHA-256 · TEKAN ESC 2X KELUAR CEPAT</p>
            </div>
          </div>

          {/* Full-width bottom wordmark cropped cleanly by the page edge */}
          <SpreadWordmark className="mt-2" />
        </footer>
      </main>

      <SecretUnlockModal
        isOpen={isUnlockOpen}
        onClose={() => setIsUnlockOpen(false)}
      />

      <MitraLoginModal
        isOpen={isMitraLoginOpen}
        onClose={() => setIsMitraLoginOpen(false)}
      />
    </div>
  );
}
