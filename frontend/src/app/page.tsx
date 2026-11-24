"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { SecretUnlockModal } from "@/components/stealth/SecretUnlockModal";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { QuickExitButton } from "@/components/vault/QuickExitButton";
import { useVaultAuth } from "@/hooks/useVaultAuth";
import { AppIcons, ICON_STROKE_WIDTH } from "@/lib/icon-map";

const WORKFLOW_STEPS = [
  {
    number: "01",
    title: "Amankan Bukti",
    description:
      "Unggah tangkapan layar, foto, audio, atau dokumen. File dienkripsi AES-256 dan disegel dengan sidik jari SHA-256 serta UTC timestamp.",
    iconKey: "encrypted" as const,
  },
  {
    number: "02",
    title: "Susun Kronologi",
    description:
      "Catat urutan kejadian secara bertahap dengan bahasa non-menghakimi dan tautkan setiap kejadian ke bukti terkait di brankas.",
    iconKey: "calendar" as const,
  },
  {
    number: "03",
    title: "Pusat Pelaporan Terpandu",
    description:
      "Cek kesiapan berkas otomatis, lalu pilih kirim laporan langsung ke lembaga mitra (Consent-Based) atau unduh Paket Lapor Mandiri PDF.",
    iconKey: "reportCenter" as const,
  },
  {
    number: "04",
    title: "Tindak Lanjut Pendamping",
    description:
      "Pantau status penanganan (SUBMITTED hingga CLOSED), bertukar pesan aman di dalam brankas, dan cabut akses lembaga kapan saja.",
    iconKey: "handshake" as const,
  },
];

export default function SamarSafeLandingPage() {
  const router = useRouter();
  const { unlockWithCredentials } = useVaultAuth();
  const [isUnlockOpen, setIsUnlockOpen] = useState(false);
  const [isLaunchingDemo, setIsLaunchingDemo] = useState(false);

  const BrandIcon = AppIcons.vaultBrand;
  const LockIcon = AppIcons.encrypted;
  const WalletIcon = AppIcons.wallet;
  const VerifiedIcon = AppIcons.verified;
  const OrgIcon = AppIcons.organization;
  const ArrowRightIcon = AppIcons.arrowRight;

  const handleOneClickSurvivorDemo = async () => {
    setIsLaunchingDemo(true);
    const res = await unlockWithCredentials("melati-aman", "882910");
    setIsLaunchingDemo(false);
    if (res.ok) {
      router.push("/vault");
    } else {
      setIsUnlockOpen(true);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--vault-bg)] text-[var(--vault-ink)]">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-[var(--vault-border)] bg-[var(--vault-surface)]">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 text-[var(--vault-ink)]"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--vault-primary)] text-white">
              <BrandIcon className="h-5 w-5" strokeWidth={ICON_STROKE_WIDTH} />
            </span>
            <span className="text-base font-semibold tracking-tight">
              SamarSafe
            </span>
          </Link>

          <nav
            aria-label="Navigasi utama"
            className="hidden items-center gap-6 md:flex"
          >
            <a
              href="#cara-kerja"
              className="text-sm font-medium text-[var(--vault-muted)] hover:text-[var(--vault-primary)] transition-colors"
            >
              Cara Kerja
            </a>
            <a
              href="#alur-lapor"
              className="text-sm font-medium text-[var(--vault-muted)] hover:text-[var(--vault-primary)] transition-colors"
            >
              Alur Lapor
            </a>
            <Link
              href="/verify"
              className="text-sm font-medium text-[var(--vault-muted)] hover:text-[var(--vault-primary)] transition-colors"
            >
              Verifikasi SHA-256
            </Link>
          </nav>

          <div className="flex items-center gap-2">
            <Link
              href="/saku"
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--vault-border)] bg-[var(--vault-surface)] px-3 text-xs font-medium text-[var(--vault-ink)] hover:bg-[var(--vault-bg)] sm:px-3.5 sm:text-sm"
            >
              <WalletIcon
                className="h-4 w-4 text-[var(--vault-primary)]"
                strokeWidth={ICON_STROKE_WIDTH}
              />
              <span className="hidden sm:inline">Mode Kamuflase</span>
            </Link>
            <QuickExitButton compact />
          </div>
        </div>
      </header>

      <main>
        {/* Hero Section */}
        <section className="border-b border-[var(--vault-border)] bg-[var(--vault-surface)]">
          <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="vault-primary">
                SDG 5 — Perlindungan Penyintas KBG &amp; KBGO
              </Badge>
              <Badge tone="vault-verified">
                Zero-Trace • Enkripsi AES-256 &amp; SHA-256
              </Badge>
            </div>

            <h1 className="mt-5 max-w-3xl font-serif text-3xl font-semibold leading-tight tracking-tight text-[var(--vault-ink)] sm:text-5xl">
              Amankan Bukti Digital Tanpa Jejak, Laporkan dengan Kendali Penuh.
            </h1>

            <p className="mt-4 max-w-2xl text-base leading-relaxed text-[var(--vault-muted)] sm:text-lg">
              SamarSafe melindungi bukti kekerasan Anda dengan enkripsi{" "}
              <strong className="font-semibold text-[var(--vault-ink)]">
                AES-256
              </strong>{" "}
              dan sidik jari integritas{" "}
              <strong className="font-semibold text-[var(--vault-ink)]">
                SHA-256 + UTC Timestamp
              </strong>{" "}
              tanpa instalasi aplikasi, dilengkapi mode kamuflase netral dan
              pusat pelaporan terpandu ke lembaga hukum terverifikasi.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Button
                variant="vault-primary"
                size="lg"
                onClick={() => setIsUnlockOpen(true)}
              >
                <LockIcon className="h-4 w-4" strokeWidth={ICON_STROKE_WIDTH} />
                Mulai Amankan Bukti &amp; Lapor
              </Button>

              <Link
                href="/saku"
                className="inline-flex min-h-[48px] items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--vault-border)] bg-[var(--vault-surface)] px-5 text-sm font-medium text-[var(--vault-ink)] hover:bg-[var(--vault-bg)] transition-colors sm:text-base"
              >
                <WalletIcon
                  className="h-4 w-4 text-[var(--vault-primary)]"
                  strokeWidth={ICON_STROKE_WIDTH}
                />
                Aktifkan Mode Kamuflase (/saku)
              </Link>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-[var(--vault-border)] pt-6 text-xs text-[var(--vault-muted)]">
              <span>Nol localStorage &amp; nol cookie permanen</span>
              <span>Pratinjau bukti buram default (16px)</span>
              <span>Tekan ESC 2x untuk keluar instan ke Google</span>
            </div>
          </div>
        </section>

        {/* Visual Stepper 4 Langkah */}
        <section
          id="cara-kerja"
          className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8"
        >
          <div id="alur-lapor" className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--vault-primary)]">
              Alur Perlindungan End-to-End
            </p>
            <h2 className="mt-2 font-serif text-2xl font-semibold text-[var(--vault-ink)] sm:text-3xl">
              Empat Langkah Terpandu dari Pengamanan hingga Pendampingan Hukum
            </h2>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {WORKFLOW_STEPS.map((step) => {
              const StepIcon = AppIcons[step.iconKey];
              return (
                <article
                  key={step.number}
                  className="flex flex-col rounded-[var(--radius-md)] border border-[var(--vault-border)] bg-[var(--vault-surface)] p-5 shadow-[var(--shadow-subtle)]"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-semibold text-[var(--vault-primary)]">
                      {step.number}
                    </span>
                    <span className="flex h-9 w-9 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--vault-primary-soft)] text-[var(--vault-primary)]">
                      <StepIcon
                        className="h-4 w-4"
                        strokeWidth={ICON_STROKE_WIDTH}
                      />
                    </span>
                  </div>
                  <h3 className="mt-4 text-base font-semibold text-[var(--vault-ink)]">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--vault-muted)]">
                    {step.description}
                  </p>
                </article>
              );
            })}
          </div>
        </section>

        {/* Panel Evaluasi Juri (1-Click Demo Launcher) */}
        <section
          aria-labelledby="demo-launcher-heading"
          className="mx-auto max-w-6xl px-4 pb-16 sm:px-6 lg:px-8"
        >
          <div className="rounded-[var(--radius-lg)] border border-[var(--vault-border)] bg-[var(--vault-surface)] p-6 shadow-[var(--shadow-card)] sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--vault-border)] pb-4">
              <div>
                <Badge tone="vault-primary">
                  Panel Evaluasi Juri — SEVENT X
                </Badge>
                <h2
                  id="demo-launcher-heading"
                  className="mt-2 font-serif text-xl font-semibold text-[var(--vault-ink)] sm:text-2xl"
                >
                  Uji Cepat Seluruh Alur SamarSafe (1-Click Demo Launcher)
                </h2>
              </div>
              <p className="font-mono text-xs text-[var(--vault-muted)]">
                Access Code Aktivasi Baru: SEVENTX2026
              </p>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <button
                type="button"
                disabled={isLaunchingDemo}
                onClick={handleOneClickSurvivorDemo}
                className="flex flex-col justify-between rounded-[var(--radius-md)] border border-[var(--vault-primary)] bg-[var(--vault-primary-soft)] p-4 text-left transition-colors hover:bg-[#CCFBF1]/70 cursor-pointer"
              >
                <div>
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--vault-primary)] text-white">
                    <LockIcon className="h-4 w-4" strokeWidth={ICON_STROKE_WIDTH} />
                  </span>
                  <p className="mt-3 text-sm font-semibold text-[var(--vault-ink)]">
                    {isLaunchingDemo
                      ? "Membuka Brankas..."
                      : "Masuk Demo Penyintas"}
                  </p>
                  <p className="mt-1 font-mono text-[11px] text-[var(--vault-muted)]">
                    melati-aman / 882910
                  </p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[var(--vault-primary)]">
                  Buka /vault
                  <ArrowRightIcon className="h-3.5 w-3.5" strokeWidth={ICON_STROKE_WIDTH} />
                </span>
              </button>

              <Link
                href="/saku"
                className="flex flex-col justify-between rounded-[var(--radius-md)] border border-[var(--vault-border)] bg-[var(--vault-bg)] p-4 text-left transition-colors hover:border-[var(--vault-primary)]"
              >
                <div>
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--vault-surface)] text-[var(--vault-ink)] border border-[var(--vault-border)]">
                    <WalletIcon className="h-4 w-4" strokeWidth={ICON_STROKE_WIDTH} />
                  </span>
                  <p className="mt-3 text-sm font-semibold text-[var(--vault-ink)]">
                    Uji Mode Kamuflase
                  </p>
                  <p className="mt-1 text-xs text-[var(--vault-muted)]">
                    SakuHarian netral gender (ketik 882910 di pencarian)
                  </p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[var(--vault-primary)]">
                  Buka /saku
                  <ArrowRightIcon className="h-3.5 w-3.5" strokeWidth={ICON_STROKE_WIDTH} />
                </span>
              </Link>

              <Link
                href="/mitra/login"
                className="flex flex-col justify-between rounded-[var(--radius-md)] border border-[var(--vault-border)] bg-[var(--vault-bg)] p-4 text-left transition-colors hover:border-[var(--vault-primary)]"
              >
                <div>
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--vault-surface)] text-[var(--vault-ink)] border border-[var(--vault-border)]">
                    <OrgIcon className="h-4 w-4" strokeWidth={ICON_STROKE_WIDTH} />
                  </span>
                  <p className="mt-3 text-sm font-semibold text-[var(--vault-ink)]">
                    Portal Pendamping Mitra
                  </p>
                  <p className="mt-1 text-xs text-[var(--vault-muted)]">
                    Staf LBH APIK / UPTD PPA &amp; Zero-Knowledge Admin
                  </p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[var(--vault-primary)]">
                  Buka /mitra/login
                  <ArrowRightIcon className="h-3.5 w-3.5" strokeWidth={ICON_STROKE_WIDTH} />
                </span>
              </Link>

              <Link
                href="/verify"
                className="flex flex-col justify-between rounded-[var(--radius-md)] border border-[var(--vault-border)] bg-[var(--vault-bg)] p-4 text-left transition-colors hover:border-[var(--vault-primary)]"
              >
                <div>
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--vault-surface)] text-[var(--vault-ink)] border border-[var(--vault-border)]">
                    <VerifiedIcon className="h-4 w-4" strokeWidth={ICON_STROKE_WIDTH} />
                  </span>
                  <p className="mt-3 text-sm font-semibold text-[var(--vault-ink)]">
                    Verifikator Publik
                  </p>
                  <p className="mt-1 text-xs text-[var(--vault-muted)]">
                    Uji integritas file asli dengan SHA-256 tanpa login
                  </p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[var(--vault-primary)]">
                  Buka /verify
                  <ArrowRightIcon className="h-3.5 w-3.5" strokeWidth={ICON_STROKE_WIDTH} />
                </span>
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[var(--vault-border)] bg-[var(--vault-surface)]">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-6 text-xs text-[var(--vault-muted)] sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>
            SamarSafe — Zero-Trace Encrypted Evidence Vault &amp; Legal Support
            Router (SDG 5).
          </p>
          <p>Darurat 24 Jam: SAPA 129 • Kepolisian 110</p>
        </div>
      </footer>

      <SecretUnlockModal
        isOpen={isUnlockOpen}
        onClose={() => setIsUnlockOpen(false)}
      />
    </div>
  );
}
