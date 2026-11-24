"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { SecretUnlockModal } from "@/components/stealth/SecretUnlockModal";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { OrganicWaveDivider } from "@/components/ui/OrganicWaveDivider";
import { QuickExitButton } from "@/components/vault/QuickExitButton";
import { useVaultAuth } from "@/hooks/useVaultAuth";
import { AppIcons, ICON_STROKE_WIDTH } from "@/lib/icon-map";

const MINI_HANDOFF_STEPS = [
  { code: "01", label: "SUBMITTED", done: true },
  { code: "02", label: "IN_REVIEW", done: true },
  { code: "03", label: "COUNSELING", done: false },
  { code: "04", label: "LEGAL_ACTION", done: false },
];

export default function SamarSafeLandingPage() {
  const router = useRouter();
  const { unlockWithCredentials } = useVaultAuth();
  const [isUnlockOpen, setIsUnlockOpen] = useState(false);
  const [isLaunchingDemo, setIsLaunchingDemo] = useState(false);
  const [previewRevealed, setPreviewRevealed] = useState(false);

  const BrandIcon = AppIcons.vaultBrand;
  const LockIcon = AppIcons.encrypted;
  const WalletIcon = AppIcons.wallet;
  const VerifiedIcon = AppIcons.verified;
  const OrgIcon = AppIcons.organization;
  const ArrowRightIcon = AppIcons.arrowRight;
  const FingerprintIcon = AppIcons.hashFingerprint;
  const RevealIcon = AppIcons.reveal;
  const HideIcon = AppIcons.hide;
  const CalendarIcon = AppIcons.calendar;
  const ReportIcon = AppIcons.reportCenter;
  const HandshakeIcon = AppIcons.handshake;
  const CheckCircleIcon = AppIcons.checkCircle;
  const RevokeIcon = AppIcons.revoke;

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
    <div className="min-h-screen bg-[var(--bg-alabaster)] text-[var(--ink-primary)]">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-30 border-b border-[var(--vault-border)] bg-[var(--bg-alabaster)]">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 text-[var(--ink-primary)]"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--accent-teal)] text-white">
              <BrandIcon className="h-5 w-5" strokeWidth={ICON_STROKE_WIDTH} />
            </span>
            <span className="text-base font-semibold tracking-[-0.02em]">
              SamarSafe
            </span>
          </Link>

          <nav
            aria-label="Navigasi utama"
            className="hidden items-center gap-7 md:flex"
          >
            <a
              href="#cara-kerja"
              className="text-sm font-medium text-[var(--ink-secondary)] hover:text-[var(--accent-teal)] transition-colors"
            >
              Cara Kerja
            </a>
            <a
              href="#alur-lapor"
              className="text-sm font-medium text-[var(--ink-secondary)] hover:text-[var(--accent-teal)] transition-colors"
            >
              Alur Lapor
            </a>
            <Link
              href="/verify"
              className="text-sm font-medium text-[var(--ink-secondary)] hover:text-[var(--accent-teal)] transition-colors"
            >
              Verifikasi SHA-256
            </Link>
          </nav>

          <div className="flex items-center gap-2">
            <Link
              href="/saku"
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--vault-border)] bg-[var(--surface-paper)] px-3 text-xs font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-mist-sage)] sm:px-3.5 sm:text-sm"
            >
              <WalletIcon
                className="h-4 w-4 text-[var(--accent-teal)]"
                strokeWidth={ICON_STROKE_WIDTH}
              />
              <span className="hidden sm:inline">Mode Kamuflase</span>
            </Link>
            <QuickExitButton compact />
          </div>
        </div>
      </header>

      <main>
        {/* Asymmetric Split Editorial Hero */}
        <section className="bg-[var(--bg-alabaster)]">
          <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 px-4 pt-12 pb-10 sm:px-6 sm:pt-16 sm:pb-14 lg:grid-cols-12 lg:px-8">
            {/* Left Editorial Column (7 cols) */}
            <div className="lg:col-span-7">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--accent-terracotta)]">
                  SDG 5 — Perlindungan Penyintas KBG &amp; KBGO
                </span>
                <span
                  className="h-1 w-1 rounded-full bg-[var(--vault-border)]"
                  aria-hidden="true"
                />
                <span className="font-mono text-[11px] text-[var(--accent-teal)]">
                  ZERO-TRACE WEB VAULT
                </span>
              </div>

              <h1 className="mt-5 font-serif text-4xl font-medium leading-[1.12] tracking-[-0.02em] text-[var(--ink-primary)] sm:text-[52px]">
                Ruang aman digital untuk mengamankan bukti, menyusun kronologi,
                dan melapor{" "}
                <em className="font-serif italic text-[var(--accent-teal)]">
                  tanpa meninggalkan jejak
                </em>
                .
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-[var(--ink-secondary)]">
                Setiap berkas yang Anda simpan dienkripsi{" "}
                <span className="font-mono text-xs font-medium text-[var(--ink-primary)]">
                  AES-256
                </span>{" "}
                dan disegel dengan sidik jari{" "}
                <span className="font-mono text-xs font-medium text-[var(--ink-primary)]">
                  SHA-256 + UTC TIMESTAMP
                </span>{" "}
                tanpa instalasi aplikasi, lengkap dengan mode kamuflase dan
                pengajuan pendampingan berbasis persetujuan.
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
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--vault-border)] bg-[var(--surface-paper)] px-5 text-sm font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-mist-sage)] transition-colors"
                >
                  <WalletIcon
                    className="h-4 w-4 text-[var(--accent-terracotta)]"
                    strokeWidth={ICON_STROKE_WIDTH}
                  />
                  Aktifkan Mode Kamuflase (/saku)
                </Link>
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[var(--vault-border)] pt-5 font-mono text-[11px] text-[var(--ink-secondary)]">
                <span>AES-256-GCM / FERNET</span>
                <span>NO LOCALSTORAGE</span>
                <span>ESC 2X QUICK EXIT</span>
              </div>
            </div>

            {/* Right Interactive Micro-UI Preview (5 cols) */}
            <div className="lg:col-span-5">
              <div className="rounded-[var(--radius-lg)] border border-[var(--vault-border)] bg-[var(--surface-paper)] p-5 shadow-[var(--shadow-card)]">
                <div className="flex items-center justify-between border-b border-[var(--vault-border)] pb-3.5">
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-[var(--accent-teal)]" />
                    <span className="font-mono text-[11px] font-medium text-[var(--ink-primary)]">
                      EVD-2026-0041 • TERSEGEL
                    </span>
                  </div>
                  <Badge tone="vault-verified">AES-256</Badge>
                </div>

                {/* Trauma-Informed Interactive Blur Micro-Preview */}
                <div className="mt-4 rounded-[var(--radius-md)] border border-[var(--vault-border)] bg-[var(--bg-mist-sage)] p-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-[var(--ink-primary)]">
                      Screenshot_Pesan_Ancaman.png
                    </p>
                    <button
                      type="button"
                      onClick={() => setPreviewRevealed((prev) => !prev)}
                      aria-pressed={previewRevealed}
                      className="inline-flex min-h-[32px] items-center gap-1 rounded-[var(--radius-sm)] border border-[var(--vault-border)] bg-[var(--surface-paper)] px-2.5 text-[11px] font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-alabaster)] cursor-pointer"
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
                    className="evidence-blur mt-3 space-y-1.5 rounded-[var(--radius-sm)] border border-[var(--vault-border)] bg-[var(--surface-paper)] p-3 text-xs text-[var(--ink-secondary)]"
                  >
                    <p className="font-medium text-[var(--ink-primary)]">
                      Pratinjau Trauma-Informed (Default Blur 16px)
                    </p>
                    <p>
                      Konten sensitif selalu disamarkan otomatis agar aman dari
                      tatapan sekitar dan mencegah pemicu trauma ulang.
                    </p>
                  </div>
                </div>

                <div className="mt-4 space-y-2 rounded-[var(--radius-sm)] border border-[var(--vault-border)] bg-[var(--bg-alabaster)] p-3">
                  <div className="flex items-center gap-1.5 font-mono text-[11px] text-[var(--accent-teal)]">
                    <FingerprintIcon
                      className="h-3.5 w-3.5"
                      strokeWidth={ICON_STROKE_WIDTH}
                    />
                    <span>SHA-256 INTEGRITY SEAL</span>
                  </div>
                  <p className="truncate font-mono text-[11px] text-[var(--ink-primary)]">
                    9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15
                  </p>
                  <p className="font-mono text-[10px] text-[var(--ink-secondary)]">
                    24 NOV 2026 07:22 UTC • SIAP VERIFIKASI DI /VERIFY
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Organic Topographic Wave Divider: Alabaster -> Mist Sage */}
        <OrganicWaveDivider
          fromBg="#FAF8F5"
          midFill="#E3ECE7"
          targetBg="#EFF4F1"
        />

        {/* Asymmetric Editorial Bento Grid (4 Langkah Alur Lapor) */}
        <section
          id="cara-kerja"
          className="bg-[var(--bg-mist-sage)] py-12 sm:py-16"
        >
          <div id="alur-lapor" className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div className="max-w-2xl">
                <p className="font-mono text-xs font-medium uppercase tracking-[0.14em] text-[var(--accent-teal)]">
                  Alur Perlindungan End-to-End
                </p>
                <h2 className="mt-2 font-serif text-3xl font-medium leading-tight tracking-[-0.02em] text-[var(--ink-primary)] sm:text-4xl">
                  Empat tahap tenang dari pengamanan bukti hingga{" "}
                  <em className="italic">pendampingan hukum nyata</em>.
                </h2>
              </div>
              <p className="max-w-xs text-xs leading-relaxed text-[var(--ink-secondary)]">
                Dirancang agar penyintas memegang kendali penuh atas setiap
                berkas tanpa tekanan.
              </p>
            </div>

            {/* Asymmetric 12-col Bento Grid (7 + 5, 5 + 7) */}
            <div className="mt-10 grid grid-cols-1 gap-5 lg:grid-cols-12">
              {/* Bento 01 (7 cols) */}
              <article className="flex flex-col justify-between rounded-[var(--radius-lg)] border border-[var(--vault-border)] bg-[var(--surface-paper)] p-6 shadow-[var(--shadow-subtle)] lg:col-span-7">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-medium text-[var(--accent-terracotta)]">
                      01 / BRANKAS BUKTI
                    </span>
                    <LockIcon
                      className="h-4 w-4 text-[var(--accent-teal)]"
                      strokeWidth={ICON_STROKE_WIDTH}
                    />
                  </div>
                  <h3 className="mt-3 font-serif text-2xl font-medium text-[var(--ink-primary)]">
                    Amankan Bukti dengan Enkripsi AES-256 &amp; Segel SHA-256
                  </h3>
                  <p className="mt-2 max-w-lg text-sm leading-relaxed text-[var(--ink-secondary)]">
                    Tangkapan layar, rekaman suara, foto, atau dokumen PDF
                    dihitung sidik jari kriptografinya terlebih dahulu sebelum
                    disimpan dalam format terenkripsi acak (<code>.enc</code>) di
                    server.
                  </p>
                </div>

                <div className="mt-6 grid grid-cols-1 gap-2.5 rounded-[var(--radius-md)] border border-[var(--vault-border)] bg-[var(--bg-alabaster)] p-3.5 sm:grid-cols-3">
                  <div>
                    <p className="font-mono text-[10px] text-[var(--ink-secondary)]">
                      ENKRIPSI DISK
                    </p>
                    <p className="mt-0.5 font-mono text-xs font-semibold text-[var(--ink-primary)]">
                      AES-256 / FERNET
                    </p>
                  </div>
                  <div>
                    <p className="font-mono text-[10px] text-[var(--ink-secondary)]">
                      INTEGRITAS
                    </p>
                    <p className="mt-0.5 font-mono text-xs font-semibold text-[var(--accent-teal)]">
                      SHA-256 + UTC
                    </p>
                  </div>
                  <div>
                    <p className="font-mono text-[10px] text-[var(--ink-secondary)]">
                      KONTROL HAPUS
                    </p>
                    <p className="mt-0.5 font-mono text-xs font-semibold text-[var(--ink-primary)]">
                      HARD DELETE
                    </p>
                  </div>
                </div>
              </article>

              {/* Bento 02 (5 cols) */}
              <article className="flex flex-col justify-between rounded-[var(--radius-lg)] border border-[var(--vault-border)] bg-[var(--surface-paper)] p-6 shadow-[var(--shadow-subtle)] lg:col-span-5">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-medium text-[var(--accent-terracotta)]">
                      02 / KRONOLOGI 5W1H
                    </span>
                    <CalendarIcon
                      className="h-4 w-4 text-[var(--accent-teal)]"
                      strokeWidth={ICON_STROKE_WIDTH}
                    />
                  </div>
                  <h3 className="mt-3 font-serif text-2xl font-medium text-[var(--ink-primary)]">
                    Susun Kronologi Tanpa Tekanan
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)]">
                    Formulir bertahap 3 langkah membantu mencatat tanggal,
                    lokasi, dan uraian fakta secara runtut lalu menautkannya ke
                    kode bukti.
                  </p>
                </div>

                <ol className="mt-5 space-y-2 border-l border-[var(--vault-border)] pl-4 text-xs">
                  <li>
                    <span className="font-mono text-[10px] text-[var(--accent-teal)]">
                      24 NOV 2026 • KBGO
                    </span>
                    <p className="font-medium text-[var(--ink-primary)]">
                      Ancaman penyebaran foto via pesan singkat
                    </p>
                  </li>
                  <li>
                    <span className="font-mono text-[10px] text-[var(--ink-secondary)]">
                      22 NOV 2026 • VERBAL
                    </span>
                    <p className="font-medium text-[var(--ink-primary)]">
                      Intimidasi melalui panggilan telepon berulang
                    </p>
                  </li>
                </ol>
              </article>

              {/* Bento 03 (5 cols) */}
              <article className="flex flex-col justify-between rounded-[var(--radius-lg)] border border-[var(--vault-border)] bg-[var(--bg-seafoam-tint)] p-6 lg:col-span-5">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-medium text-[var(--accent-teal)]">
                      03 / PUSAT PELAPORAN
                    </span>
                    <ReportIcon
                      className="h-4 w-4 text-[var(--accent-teal)]"
                      strokeWidth={ICON_STROKE_WIDTH}
                    />
                  </div>
                  <h3 className="mt-3 font-serif text-2xl font-medium text-[var(--ink-primary)]">
                    Triage Darurat &amp; 2 Jalur Lapor Nyata
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)]">
                    Cek kesiapan berkas otomatis sebelum memilih kirim ke
                    lembaga mitra (SAPA 129, LBH APIK, UPTD PPA, SAFEnet) atau
                    unduh Paket Lapor Mandiri PDF.
                  </p>
                </div>

                <div className="mt-5 space-y-2">
                  <div className="flex items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--vault-border)] bg-[var(--surface-paper)] px-3 py-2 text-xs font-medium text-[var(--ink-primary)]">
                    <CheckCircleIcon
                      className="h-4 w-4 text-[var(--vault-verified)]"
                      strokeWidth={ICON_STROKE_WIDTH}
                    />
                    Jalur A: Pengajuan ke Lembaga Terverifikasi
                  </div>
                  <div className="flex items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--vault-border)] bg-[var(--surface-paper)] px-3 py-2 text-xs font-medium text-[var(--ink-primary)]">
                    <CheckCircleIcon
                      className="h-4 w-4 text-[var(--vault-verified)]"
                      strokeWidth={ICON_STROKE_WIDTH}
                    />
                    Jalur B: Unduh PDF Legal-Ready Dossier
                  </div>
                </div>
              </article>

              {/* Bento 04 (7 cols) */}
              <article className="flex flex-col justify-between rounded-[var(--radius-lg)] border border-[var(--vault-border)] bg-[var(--surface-paper)] p-6 shadow-[var(--shadow-subtle)] lg:col-span-7">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-medium text-[var(--accent-terracotta)]">
                      04 / CONSENT-BASED HANDOFF
                    </span>
                    <HandshakeIcon
                      className="h-4 w-4 text-[var(--accent-teal)]"
                      strokeWidth={ICON_STROKE_WIDTH}
                    />
                  </div>
                  <h3 className="mt-3 font-serif text-2xl font-medium text-[var(--ink-primary)]">
                    Tindak Lanjut Pendamping &amp; Kendali Cabut Akses Instan
                  </h3>
                  <p className="mt-2 max-w-xl text-sm leading-relaxed text-[var(--ink-secondary)]">
                    Lembaga mitra hanya melihat bukti yang Anda centang, dan
                    administrator sistem bekerja dengan prinsip{" "}
                    <strong className="font-medium text-[var(--ink-primary)]">
                      Zero-Knowledge
                    </strong>
                    . Kapan pun Anda merasa tidak nyaman, cabut akses lembaga
                    dalam satu klik.
                  </p>
                </div>

                <div className="mt-6 space-y-3">
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {MINI_HANDOFF_STEPS.map((s) => (
                      <div
                        key={s.code}
                        className={`rounded-[var(--radius-sm)] border px-2.5 py-2 font-mono text-[10px] ${
                          s.done
                            ? "border-[#CCFBF1] bg-[var(--bg-mist-sage)] font-semibold text-[var(--accent-teal)]"
                            : "border-[var(--vault-border)] bg-[var(--bg-alabaster)] text-[var(--ink-secondary)]"
                        }`}
                      >
                        <span className="block opacity-70">{s.code}</span>
                        <span>{s.label}</span>
                      </div>
                    ))}
                  </div>
                  <div className="flex items-center justify-between rounded-[var(--radius-sm)] border border-[#FECACA] bg-[var(--vault-danger-soft)] px-3 py-2 text-xs text-[var(--danger-crimson)]">
                    <span className="inline-flex items-center gap-1.5 font-medium">
                      <RevokeIcon
                        className="h-3.5 w-3.5"
                        strokeWidth={ICON_STROKE_WIDTH}
                      />
                      Cabut Akses Lembaga (REVOKED_BY_USER)
                    </span>
                    <span className="font-mono text-[10px]">
                      INSTANT 403 BLOCK
                    </span>
                  </div>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* Organic Topographic Wave Divider: Mist Sage -> Alabaster */}
        <OrganicWaveDivider
          fromBg="#EFF4F1"
          midFill="#E3ECE7"
          targetBg="#FAF8F5"
          flip
        />

        {/* Panel Evaluasi Juri (1-Click Demo Launcher) */}
        <section
          aria-labelledby="demo-launcher-heading"
          className="bg-[var(--bg-alabaster)] py-12 sm:py-16"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="rounded-[var(--radius-lg)] border border-[var(--vault-border)] bg-[var(--surface-paper)] p-6 shadow-[var(--shadow-card)] sm:p-8">
              <div className="flex flex-col gap-3 border-b border-[var(--vault-border)] pb-5 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="font-mono text-xs font-medium uppercase tracking-[0.14em] text-[var(--accent-terracotta)]">
                    Panel Evaluasi Juri — SEVENT X
                  </p>
                  <h2
                    id="demo-launcher-heading"
                    className="mt-1.5 font-serif text-2xl font-medium text-[var(--ink-primary)] sm:text-3xl"
                  >
                    Uji Cepat Seluruh Peran &amp; Alur Sistem
                  </h2>
                </div>
                <span className="inline-flex items-center rounded-[var(--radius-sm)] border border-[var(--vault-border)] bg-[var(--bg-alabaster)] px-3 py-1.5 font-mono text-xs text-[var(--ink-primary)]">
                  Kode Rujukan Aktivasi: SEVENTX2026
                </span>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <button
                  type="button"
                  disabled={isLaunchingDemo}
                  onClick={handleOneClickSurvivorDemo}
                  className="group flex flex-col justify-between rounded-[var(--radius-md)] border border-[var(--accent-teal)] bg-[var(--bg-mist-sage)] p-4 text-left transition-colors hover:bg-[var(--bg-seafoam-tint)] cursor-pointer"
                >
                  <div>
                    <LockIcon
                      className="h-5 w-5 text-[var(--accent-teal)]"
                      strokeWidth={ICON_STROKE_WIDTH}
                    />
                    <p className="mt-3 text-sm font-semibold text-[var(--ink-primary)]">
                      {isLaunchingDemo
                        ? "Membuka Brankas..."
                        : "Masuk Demo Penyintas"}
                    </p>
                    <p className="mt-1 font-mono text-[11px] text-[var(--ink-secondary)]">
                      melati-aman / 882910
                    </p>
                  </div>
                  <span className="mt-5 inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-teal)]">
                    Buka /vault
                    <ArrowRightIcon
                      className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                      strokeWidth={ICON_STROKE_WIDTH}
                    />
                  </span>
                </button>

                <Link
                  href="/saku"
                  className="group flex flex-col justify-between rounded-[var(--radius-md)] border border-[var(--vault-border)] bg-[var(--bg-alabaster)] p-4 text-left transition-colors hover:border-[var(--accent-teal)]"
                >
                  <div>
                    <WalletIcon
                      className="h-5 w-5 text-[var(--accent-terracotta)]"
                      strokeWidth={ICON_STROKE_WIDTH}
                    />
                    <p className="mt-3 text-sm font-semibold text-[var(--ink-primary)]">
                      Uji Mode Kamuflase
                    </p>
                    <p className="mt-1 text-xs text-[var(--ink-secondary)]">
                      SakuHarian netral gender (ketik 882910 di pencarian)
                    </p>
                  </div>
                  <span className="mt-5 inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-teal)]">
                    Buka /saku
                    <ArrowRightIcon
                      className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                      strokeWidth={ICON_STROKE_WIDTH}
                    />
                  </span>
                </Link>

                <Link
                  href="/mitra/login"
                  className="group flex flex-col justify-between rounded-[var(--radius-md)] border border-[var(--vault-border)] bg-[var(--bg-alabaster)] p-4 text-left transition-colors hover:border-[var(--accent-teal)]"
                >
                  <div>
                    <OrgIcon
                      className="h-5 w-5 text-[var(--accent-teal)]"
                      strokeWidth={ICON_STROKE_WIDTH}
                    />
                    <p className="mt-3 text-sm font-semibold text-[var(--ink-primary)]">
                      Portal Pendamping Mitra
                    </p>
                    <p className="mt-1 text-xs text-[var(--ink-secondary)]">
                      Staf LBH APIK / UPTD PPA &amp; Zero-Knowledge Admin
                    </p>
                  </div>
                  <span className="mt-5 inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-teal)]">
                    Buka /mitra/login
                    <ArrowRightIcon
                      className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                      strokeWidth={ICON_STROKE_WIDTH}
                    />
                  </span>
                </Link>

                <Link
                  href="/verify"
                  className="group flex flex-col justify-between rounded-[var(--radius-md)] border border-[var(--vault-border)] bg-[var(--bg-alabaster)] p-4 text-left transition-colors hover:border-[var(--accent-teal)]"
                >
                  <div>
                    <VerifiedIcon
                      className="h-5 w-5 text-[var(--vault-verified)]"
                      strokeWidth={ICON_STROKE_WIDTH}
                    />
                    <p className="mt-3 text-sm font-semibold text-[var(--ink-primary)]">
                      Verifikator Publik
                    </p>
                    <p className="mt-1 text-xs text-[var(--ink-secondary)]">
                      Cocokkan integritas file asli SHA-256 tanpa login
                    </p>
                  </div>
                  <span className="mt-5 inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-teal)]">
                    Buka /verify
                    <ArrowRightIcon
                      className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                      strokeWidth={ICON_STROKE_WIDTH}
                    />
                  </span>
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[var(--vault-border)] bg-[var(--surface-paper)]">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-6 text-xs text-[var(--ink-secondary)] sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>
            SamarSafe — Zero-Trace Encrypted Evidence Vault &amp; Legal Support
            Router (SDG 5).
          </p>
          <p className="font-mono">DARURAT 24 JAM: SAPA 129 • POLRI 110</p>
        </div>
      </footer>

      <SecretUnlockModal
        isOpen={isUnlockOpen}
        onClose={() => setIsUnlockOpen(false)}
      />
    </div>
  );
}
