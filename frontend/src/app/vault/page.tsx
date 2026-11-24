"use client";

import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useQuickExit } from "@/hooks/useQuickExit";
import { useVaultAuth } from "@/hooks/useVaultAuth";
import { AppIcons, ICON_STROKE_WIDTH } from "@/lib/icon-map";

export default function VaultPlaceholderPage() {
  const { session, wipeSession } = useVaultAuth();
  const { triggerQuickExit } = useQuickExit();

  const BrandIcon = AppIcons.vaultBrand;
  const ExitIcon = AppIcons.quickExit;
  const LockIcon = AppIcons.encrypted;
  const BackIcon = AppIcons.back;

  return (
    <div className="min-h-screen bg-[var(--vault-bg)] text-[var(--vault-ink)]">
      <header className="sticky top-0 z-30 border-b border-[var(--vault-border)] bg-[var(--vault-surface)]">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--vault-primary)] text-white">
              <BrandIcon className="h-5 w-5" strokeWidth={ICON_STROKE_WIDTH} />
            </span>
            <div>
              <p className="text-sm font-semibold text-[var(--vault-ink)]">
                SamarSafe Vault
              </p>
              <p className="text-xs text-[var(--vault-muted)]">
                Sesi In-Memory • Tanpa Cookies
              </p>
            </div>
          </div>

          <Button
            variant="vault-danger"
            size="md"
            onClick={triggerQuickExit}
            aria-label="Keluar cepat ke Google (ESC 2 kali)"
          >
            <ExitIcon className="h-4 w-4" strokeWidth={ICON_STROKE_WIDTH} />
            <span>Keluar Cepat</span>
            <kbd className="hidden rounded bg-white/15 px-1.5 py-0.5 font-mono text-[11px] sm:inline">
              ESC 2x
            </kbd>
          </Button>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <div className="rounded-[var(--radius-lg)] border border-[var(--vault-border)] bg-[var(--vault-surface)] p-6 shadow-[var(--shadow-subtle)] sm:p-8">
          <Badge tone="vault-primary">
            <LockIcon className="h-3.5 w-3.5" strokeWidth={ICON_STROKE_WIDTH} />
            {session.isAuthenticated
              ? `Sesi Aktif: ${session.alias}`
              : "Pratinjau Sesi Brankas"}
          </Badge>

          <h1 className="mt-4 text-2xl font-semibold tracking-tight text-[var(--vault-ink)]">
            Akses Brankas Berhasil Dibuka
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[var(--vault-muted)]">
            Halaman ini adalah placeholder sementara untuk memverifikasi alur
            Secret Trigger dari DapurHarian dan mekanisme Quick Exit (ESC 2x)
            pada Step 1. Antarmuka penuh Vault Mode (Ringkasan, Brankas Bukti,
            Kronologi, Dossier PDF, Bantuan Hukum, dan Verifikasi) akan dibangun
            pada Step 2.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-[var(--vault-border)] pt-6">
            <Link
              href="/"
              onClick={() => wipeSession()}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--vault-border)] bg-[var(--vault-surface)] px-4 py-2 text-sm font-medium text-[var(--vault-ink)] hover:bg-[var(--vault-bg)]"
            >
              <BackIcon className="h-4 w-4" strokeWidth={ICON_STROKE_WIDTH} />
              Kunci &amp; Kembali ke DapurHarian
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
