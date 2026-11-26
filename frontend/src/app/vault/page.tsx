"use client";

import Link from "next/link";
import { EvidenceCard } from "@/components/vault/EvidenceCard";
import { useVaultData } from "@/hooks/useVaultData";
import { AppIcons, ICON_STROKE_WIDTH } from "@/lib/icon-map";

export default function VaultOverviewPage() {
  const { evidences, chronology } = useVaultData();

  const LockIcon = AppIcons.encrypted;
  const CalendarIcon = AppIcons.calendar;
  const VerifiedIcon = AppIcons.verified;
  const ChevronRightIcon = AppIcons.chevronRight;
  const UploadIcon = AppIcons.upload;
  const ExportIcon = AppIcons.exportPdf;
  const LegalIcon = AppIcons.legal;

  const recentEvidences = evidences.slice(0, 3);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--hairline)] pb-5">
        <div>
          <p className="font-mono text-[11px] font-bold uppercase tracking-[0.1em] text-[var(--ink-blue)]">
            RINGKASAN BRANKAS
          </p>
          <h1 className="mt-1.5 font-serif text-3xl font-medium tracking-[-0.01em] text-[var(--ink)]">
            Ruang penyimpanan{" "}
            <span className="text-[var(--ink-blue)]">
              aman Anda
            </span>
          </h1>
          <p className="mt-2 font-sans text-sm leading-relaxed text-[var(--ink-secondary)]">
            Seluruh bukti dicatat dengan sidik jari SHA-256 dan pratinjau
            disamarkan otomatis untuk ketenangan Anda.
          </p>
        </div>

        <Link
          href="/vault/evidence"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-none border border-[var(--ink)] bg-[var(--ink)] px-5 font-mono text-[11px] font-bold uppercase tracking-[0.09em] text-[var(--paper)] transition-colors hover:bg-[#222D42]"
        >
          <UploadIcon className="h-3.5 w-3.5" strokeWidth={ICON_STROKE_WIDTH} />
          Unggah Bukti Baru
        </Link>
      </div>

      {/* 3 Metrik Utama */}
      <section
        aria-label="Statistik brankas"
        className="grid grid-cols-1 gap-4 sm:grid-cols-3"
      >
        <div className="rounded-[var(--radius-md)] border border-[var(--vault-border)] bg-[var(--vault-surface)] p-5 shadow-[var(--shadow-subtle)]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[var(--vault-muted)]">
              Bukti Terenkripsi
            </span>
            <LockIcon
              className="h-4 w-4 text-[var(--vault-primary)]"
              strokeWidth={ICON_STROKE_WIDTH}
            />
          </div>
          <p className="mt-2 font-mono text-2xl font-semibold text-[var(--vault-ink)]">
            {evidences.length}
          </p>
          <p className="mt-1 text-xs text-[var(--vault-muted)]">
            Tersegel AES-256 &amp; UTC Timestamp
          </p>
        </div>

        <div className="rounded-[var(--radius-md)] border border-[var(--vault-border)] bg-[var(--vault-surface)] p-5 shadow-[var(--shadow-subtle)]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[var(--vault-muted)]">
              Kejadian di Kronologi
            </span>
            <CalendarIcon
              className="h-4 w-4 text-[var(--vault-primary)]"
              strokeWidth={ICON_STROKE_WIDTH}
            />
          </div>
          <p className="mt-2 font-mono text-2xl font-semibold text-[var(--vault-ink)]">
            {chronology.length}
          </p>
          <p className="mt-1 text-xs text-[var(--vault-muted)]">
            Terurut kronologis siap ekspor
          </p>
        </div>

        <div className="rounded-[var(--radius-md)] border border-[var(--vault-border)] bg-[var(--vault-surface)] p-5 shadow-[var(--shadow-subtle)]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[var(--vault-muted)]">
              Integritas Bukti
            </span>
            <VerifiedIcon
              className="h-4 w-4 text-[var(--vault-verified)]"
              strokeWidth={ICON_STROKE_WIDTH}
            />
          </div>
          <p className="mt-2 font-mono text-2xl font-semibold text-[var(--vault-verified)]">
            100% Utuh
          </p>
          <p className="mt-1 text-xs text-[var(--vault-muted)]">
            Sidik jari SHA-256 terverifikasi
          </p>
        </div>
      </section>

      {/* Aksi Cepat */}
      <section className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Link
          href="/vault/chronology"
          className="flex items-center justify-between rounded-[var(--radius-md)] border border-[var(--vault-border)] bg-[var(--vault-surface)] p-4 hover:border-[var(--vault-primary)] transition-colors"
        >
          <div className="flex items-center gap-3">
            <CalendarIcon
              className="h-5 w-5 text-[var(--vault-primary)]"
              strokeWidth={ICON_STROKE_WIDTH}
            />
            <div>
              <p className="text-sm font-semibold text-[var(--vault-ink)]">
                Catat Kronologi
              </p>
              <p className="text-xs text-[var(--vault-muted)]">
                Formulir bertahap &amp; tenang
              </p>
            </div>
          </div>
          <ChevronRightIcon
            className="h-4 w-4 text-[var(--vault-muted)]"
            strokeWidth={ICON_STROKE_WIDTH}
          />
        </Link>

        <Link
          href="/vault/dossier"
          className="flex items-center justify-between rounded-[var(--radius-md)] border border-[var(--vault-border)] bg-[var(--vault-surface)] p-4 hover:border-[var(--vault-primary)] transition-colors"
        >
          <div className="flex items-center gap-3">
            <ExportIcon
              className="h-5 w-5 text-[var(--vault-primary)]"
              strokeWidth={ICON_STROKE_WIDTH}
            />
            <div>
              <p className="text-sm font-semibold text-[var(--vault-ink)]">
                Ekspor Berkas PDF
              </p>
              <p className="text-xs text-[var(--vault-muted)]">
                Format siap lapor LBH/PPA
              </p>
            </div>
          </div>
          <ChevronRightIcon
            className="h-4 w-4 text-[var(--vault-muted)]"
            strokeWidth={ICON_STROKE_WIDTH}
          />
        </Link>

        <Link
          href="/vault/support"
          className="flex items-center justify-between rounded-[var(--radius-md)] border border-[var(--vault-border)] bg-[var(--vault-surface)] p-4 hover:border-[var(--vault-primary)] transition-colors"
        >
          <div className="flex items-center gap-3">
            <LegalIcon
              className="h-5 w-5 text-[var(--vault-primary)]"
              strokeWidth={ICON_STROKE_WIDTH}
            />
            <div>
              <p className="text-sm font-semibold text-[var(--vault-ink)]">
                Bantuan Hukum
              </p>
              <p className="text-xs text-[var(--vault-muted)]">
                SAPA 129, LBH APIK, SAFEnet
              </p>
            </div>
          </div>
          <ChevronRightIcon
            className="h-4 w-4 text-[var(--vault-muted)]"
            strokeWidth={ICON_STROKE_WIDTH}
          />
        </Link>
      </section>

      {/* Daftar Bukti Terbaru */}
      <section aria-labelledby="recent-evidences-heading">
        <div className="flex items-center justify-between">
          <div>
            <h2
              id="recent-evidences-heading"
              className="text-base font-semibold text-[var(--vault-ink)]"
            >
              Bukti Terbaru
            </h2>
            <p className="text-xs text-[var(--vault-muted)]">
              Pratinjau diburamkan secara default. Klik &ldquo;Tampilkan&rdquo;
              hanya saat situasi sekitar aman.
            </p>
          </div>
          <Link
            href="/vault/evidence"
            className="text-xs font-semibold text-[var(--vault-primary)] hover:underline"
          >
            Lihat semua ({evidences.length})
          </Link>
        </div>

        <div className="mt-4 space-y-3">
          {recentEvidences.length > 0 ? (
            recentEvidences.map((item) => (
              <EvidenceCard key={item.id} evidence={item} />
            ))
          ) : (
            <div className="rounded-[var(--radius-md)] border border-[var(--vault-border)] bg-[var(--vault-surface)] p-8 text-center">
              <p className="text-sm text-[var(--vault-muted)]">
                Ruang ini milik Anda dan terenkripsi penuh. Mulai simpan bukti
                pertama kapan pun Anda siap.
              </p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
