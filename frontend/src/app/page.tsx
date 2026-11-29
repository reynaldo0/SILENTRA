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
import { DapurHarianView } from "@/components/stealth/DapurHarianView";
import { SecretUnlockModal } from "@/components/stealth/SecretUnlockModal";
import { SilentraBrand } from "@/components/ui/SilentraBrand";
import { QuickExitButton } from "@/components/vault/QuickExitButton";
import { useStealthMode } from "@/hooks/useStealthMode";
import { useVaultAuth } from "@/hooks/useVaultAuth";
import { AppIcons, ICON_STROKE_WIDTH } from "@/lib/icon-map";

const CORE_STEPS = [
  {
    label: "01 / BRANKAS TERENKRIPSI",
    description:
      "Unggah tangkapan layar, rekaman suara, foto, atau dokumen. Setiap berkas langsung dikunci dengan enkripsi AES-256, disegel keasliannya dengan SHA-256, dan pratinjaunya disamarkan otomatis.",
    value: "AES-256",
  },
  {
    label: "02 / KRONOLOGI & PDF",
    description:
      "Catat waktu, lokasi, dan kejadian secara bertahap tanpa tekanan, tautkan langsung ke bukti terkait, lalu ekspor menjadi berkas PDF siap lapor kapan pun dibutuhkan.",
    value: "SIAP LAPOR",
  },
  {
    label: "03 / PENYAMARAN & KELUAR CEPAT",
    description:
      "Aktifkan layar penyamaran resep masakan DapurHarian di URL utama (/) bila situasi sekitar tidak aman, atau tekan ESC 2 kali untuk menghapus jejak sesi seketika sambil menjaga bukti tetap aman.",
    value: "ESC 2X",
  },
  {
    label: "04 / RUJUKAN & KENDALI PENUH",
    description:
      "Pilih sendiri bukti yang ingin dibagikan ke lembaga pendamping resmi (SAPA 129, LBH APIK, SAFEnet, UPTD PPA) dan cabut akses mereka kapan saja dalam satu klik.",
    value: "1 KLIK",
  },
] as const;

export default function SilentraLandingPage() {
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
    return <DapurHarianView onExitCamouflage={deactivateCamouflage} />;
  }

  const handleOpenSurvivorVault = () => {
    if (session.isAuthenticated && session.role === "SURVIVOR") {
      router.replace("/vault");
      return;
    }
    setIsUnlockOpen(true);
  };

  const handleOpenMitraPortal = () => {
    if (
      session.isAuthenticated &&
      (session.role === "CASE_WORKER" || session.role === "SYSTEM_ADMIN")
    ) {
      router.replace("/mitra/dashboard");
      return;
    }
    setIsMitraLoginOpen(true);
  };

  return (
    <div className="min-h-screen bg-[var(--paper)] text-[var(--ink)]">
      {/* Fixed 58px Translucent 60-30-10 Navigation */}
      <header className="fixed inset-x-0 top-0 z-40 h-[58px] border-b border-[var(--hairline)] bg-white/92 backdrop-blur-[12px]">
        <div className="mx-auto flex h-full max-w-[1280px] items-center justify-between gap-4 px-5 sm:px-8 lg:px-12">
          <SilentraBrand href="/" />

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
              href="#keamanan"
              className="font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--ink-secondary)] transition-colors hover:text-[var(--ink-blue)]"
            >
              Keamanan
            </a>
            <a
              href="#akses"
              className="font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--ink-secondary)] transition-colors hover:text-[var(--ink-blue)]"
            >
              Akses Cepat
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
              className="hidden min-h-[38px] items-center rounded-none border border-[var(--hairline-strong)] px-3.5 font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--ink)] transition-colors hover:border-[var(--cyan)] hover:text-[var(--ink)] sm:inline-flex cursor-pointer"
            >
              Mode Penyamaran
            </button>
            <QuickExitButton compact />
          </div>
        </div>
      </header>

      {/* Single Travelling Archival Seal Cut-Out Across Opening Sections */}
      <TravellingSealArtifact />

      <main className="pt-[58px]">
        {/* 01 · HERO SECTION (#F3F8FC) */}
        <section className="relative flex min-h-[calc(100svh-58px)] flex-col overflow-hidden bg-[var(--paper-deep)]">
          <HeroBackdropIllustration />
          <div className="mx-auto flex w-full max-w-[1280px] flex-1 flex-col px-5 pt-12 sm:px-8 sm:pt-16 lg:px-12 lg:pt-20">
            <div className="relative z-30 max-w-2xl lg:max-w-[46vw]">
              <p className="inline-flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-[0.09em] text-[var(--cyan-ink)]">
                <span
                  className="inline-block h-2 w-2 bg-[var(--cyan)]"
                  aria-hidden="true"
                />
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
                instalasi aplikasi, lengkap dengan layar penyamaran dan keluar
                cepat.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleOpenSurvivorVault}
                  className="inline-flex min-h-[46px] items-center justify-center gap-2.5 rounded-none border border-[var(--ink)] bg-[var(--ink)] px-6 font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-white transition-colors hover:bg-[#0D2552] cursor-pointer"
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
                  className="inline-flex min-h-[46px] items-center justify-center rounded-none border border-[var(--hairline-strong)] bg-white px-5 font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--ink)] transition-colors hover:border-[var(--cyan)] cursor-pointer"
                >
                  Buka Mode Penyamaran
                </button>
              </div>
            </div>

            {/* Concise Trust Spec Strip */}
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
                  <p className="mt-1 font-mono text-[12px] font-bold tracking-[0.05em] text-[var(--cyan-ink)]">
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

          <SpreadWordmark scrollReactive />
        </section>

        <EditorialWaveRibbon fromBg="#F3F8FC" toBg="#FFFFFF" variant="contour" />

        {/* 02 · CARA KERJA & PERLINDUNGAN INTI (#FFFFFF) */}
        <section
          id="cara-kerja"
          className="relative z-30 bg-[var(--paper)] py-16 sm:py-24"
        >
          <div className="mx-auto grid max-w-[1280px] grid-cols-1 gap-12 px-5 sm:px-8 lg:grid-cols-12 lg:gap-16 lg:px-12">
            <div className="lg:col-span-5" data-reveal="">
              <p className="font-mono text-[11px] font-bold uppercase tracking-[0.09em] text-[var(--cyan-ink)]">
                01 · ALUR PERLINDUNGAN
              </p>
              <h2
                className="mt-4 font-serif font-medium leading-[1.2] tracking-[-0.01em] text-[var(--ink)]"
                style={{ fontSize: "clamp(28px, 3.2vw, 44px)" }}
              >
                Empat langkah tenang dari simpan bukti hingga{" "}
                <span className="border-b-2 border-[var(--cyan)] pb-0.5 text-[var(--ink)]">
                  pendampingan nyata
                </span>
                .
              </h2>
              <p className="mt-5 max-w-md font-sans text-[15px] leading-[1.75] text-[var(--ink-secondary)]">
                Dirancang agar Anda tetap memegang kendali penuh atas setiap
                berkas, privasi perangkat, dan keputusan melapor kapan pun Anda
                siap.
              </p>
              <SectionIllustration kind="shield-layers" />
            </div>

            <div className="lg:col-span-7" data-reveal="">
              <div className="border-t border-[var(--hairline)]">
                {CORE_STEPS.map((row) => (
                  <div
                    key={row.label}
                    className="grid grid-cols-1 gap-2 border-b border-[var(--hairline)] py-6 sm:grid-cols-12 sm:items-baseline sm:gap-4"
                  >
                    <p className="font-mono text-[12px] font-bold uppercase tracking-[0.06em] text-[var(--cyan-ink)] sm:col-span-4">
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

        {/* 03 · DEMONSTRASI INTERAKTIF ENKRIPSI & PRIVASI (#F3F8FC) */}
        <section
          id="keamanan"
          className="relative z-30 bg-[var(--paper-deep)] py-16 sm:py-24"
        >
          <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
            <div
              className="mb-10 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between"
              data-reveal=""
            >
              <div className="max-w-2xl">
                <p className="font-mono text-[11px] font-bold uppercase tracking-[0.09em] text-[var(--cyan-ink)]">
                  02 · CARA ENKRIPSI &amp; KEAMANAN BEKERJA
                </p>
                <h2
                  className="mt-3 font-serif font-medium leading-[1.2] tracking-[-0.01em] text-[var(--ink)]"
                  style={{ fontSize: "clamp(28px, 3.2vw, 44px)" }}
                >
                  Lihat langsung bagaimana berkas Anda{" "}
                  <span className="border-b-2 border-[var(--cyan)] pb-0.5 text-[var(--ink)]">
                    dikunci dan dilindungi
                  </span>
                  .
                </h2>
              </div>
              <p className="max-w-sm font-sans text-[14px] leading-[1.7] text-[var(--ink-secondary)]">
                Pilih tiap tahap di bawah untuk melihat alur enkripsi AES-256
                serta mencoba pratinjau buram otomatis.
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

        {/* 04 · AKSES CEPAT SEMUA PERAN & FOOTER (#FFFFFF) */}
        <footer
          id="akses"
          className="relative z-30 overflow-hidden bg-[var(--paper)] pt-16 sm:pt-24"
        >
          <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
            <div
              className="border border-[var(--hairline-strong)] bg-[var(--paper-sheet)]"
              data-reveal=""
            >
              <div className="flex flex-col gap-3 border-b border-[var(--hairline)] px-6 py-5 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="font-mono text-[11px] font-bold uppercase tracking-[0.09em] text-[var(--cyan-ink)]">
                    03 · AKSES CEPAT SILENTRA
                  </p>
                  <h2 className="mt-1.5 font-serif text-2xl font-medium tracking-[-0.01em] text-[var(--ink)] sm:text-3xl">
                    Pilih ruang sesuai kebutuhan Anda
                  </h2>
                </div>
                <div className="border border-[var(--hairline-strong)] px-3.5 py-2 font-mono text-[11px] font-bold tracking-[0.07em] text-[var(--ink)]">
                  KODE RUJUKAN:{" "}
                  <span className="text-[var(--cyan-ink)]">SEVENTX2026</span>
                </div>
              </div>

              <div className="grid grid-cols-1 divide-y divide-[var(--hairline)] sm:grid-cols-2 lg:grid-cols-4 lg:divide-x lg:divide-y-0">
                <button
                  type="button"
                  onClick={handleOpenSurvivorVault}
                  className="group flex flex-col justify-between p-6 text-left transition-colors hover:bg-[var(--paper-deep)] cursor-pointer"
                >
                  <div>
                    <p className="font-mono text-[10px] font-bold uppercase tracking-[0.09em] text-[var(--cyan-ink)]">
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
                  <span className="mt-6 inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--ink)] group-hover:text-[var(--cyan-ink)]">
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
                  className="group flex flex-col justify-between p-6 text-left transition-colors hover:bg-[var(--paper-deep)] cursor-pointer"
                >
                  <div>
                    <p className="font-mono text-[10px] font-bold uppercase tracking-[0.09em] text-[var(--cyan-ink)]">
                      02 · PENYAMARAN
                    </p>
                    <p className="mt-2.5 font-serif text-xl font-medium text-[var(--ink)]">
                      Mode DapurHarian
                    </p>
                    <p className="mt-2 font-sans text-[13px] leading-[1.65] text-[var(--ink-secondary)]">
                      Layar katalog resep masakan rumahan di URL utama. Ketik
                      882910 di pencarian, atau klik 3x logo DapurHarian di kiri
                      atas untuk kembali.
                    </p>
                  </div>
                  <span className="mt-6 inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--ink)] group-hover:text-[var(--cyan-ink)]">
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
                  className="group flex flex-col justify-between p-6 text-left transition-colors hover:bg-[var(--paper-deep)] cursor-pointer"
                >
                  <div>
                    <p className="font-mono text-[10px] font-bold uppercase tracking-[0.09em] text-[var(--cyan-ink)]">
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
                  <span className="mt-6 inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--ink)] group-hover:text-[var(--cyan-ink)]">
                    Masuk Portal Mitra
                    <ArrowRightIcon
                      className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1"
                      strokeWidth={ICON_STROKE_WIDTH}
                    />
                  </span>
                </button>

                <Link
                  href="/verify"
                  replace
                  className="group flex flex-col justify-between p-6 text-left transition-colors hover:bg-[var(--paper-deep)]"
                >
                  <div>
                    <p className="font-mono text-[10px] font-bold uppercase tracking-[0.09em] text-[var(--cyan-ink)]">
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
                  <span className="mt-6 inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--ink)] group-hover:text-[var(--cyan-ink)]">
                    Cek Keaslian
                    <ArrowRightIcon
                      className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1"
                      strokeWidth={ICON_STROKE_WIDTH}
                    />
                  </span>
                </Link>
              </div>
            </div>

            <div className="mt-12 flex flex-col gap-2 border-t border-[var(--hairline)] py-5 font-mono text-[11px] tracking-[0.06em] text-[var(--ink-muted)] sm:flex-row sm:items-center sm:justify-between">
              <p>
                SILENTRA — BRANKAS BUKTI DIGITAL TERENKRIPSI &amp; RUJUKAN
                PENDAMPINGAN AMAN
              </p>
              <p>DARURAT 24 JAM · SAPA 129 · POLRI 110</p>
            </div>
          </div>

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
