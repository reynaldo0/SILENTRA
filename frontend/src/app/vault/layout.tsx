"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { SecretUnlockModal } from "@/components/stealth/SecretUnlockModal";
import { QuickExitButton } from "@/components/vault/QuickExitButton";
import { useAutoLock } from "@/hooks/useAutoLock";
import { useStealthMode } from "@/hooks/useStealthMode";
import { useVaultAuth } from "@/hooks/useVaultAuth";
import { AppIcons, ICON_STROKE_WIDTH } from "@/lib/icon-map";

const NAV_ITEMS = [
  { href: "/vault", label: "Ringkasan", iconKey: "vaultBrand" },
  { href: "/vault/evidence", label: "Brankas Bukti", iconKey: "encrypted" },
  { href: "/vault/chronology", label: "Kronologi", iconKey: "calendar" },
  { href: "/vault/report", label: "Pusat Pelaporan", iconKey: "reportCenter" },
  { href: "/vault/cases", label: "Tiket & Tindak Lanjut", iconKey: "caseTicket" },
  { href: "/vault/dossier", label: "Ekspor PDF", iconKey: "exportPdf" },
  { href: "/vault/support", label: "Bantuan Hukum", iconKey: "legal" },
  { href: "/verify", label: "Verifikasi", iconKey: "verified" },
] as const;

export default function VaultLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { session, wipeSession } = useVaultAuth();
  const { activateCamouflage, deactivateCamouflage } = useStealthMode();
  const [isLargeText, setIsLargeText] = useState(false);
  const [isUnlockModalOpen, setIsUnlockModalOpen] = useState(false);

  const isAuthorizedSurvivor =
    session.isAuthenticated && session.role === "SURVIVOR";

  // FR-03.3: Auto-lock kembali ke Mode Penyamaran (di root /) jika tidak aktif 10 menit
  useAutoLock(isAuthorizedSurvivor);

  const TextScaleIcon = AppIcons.textScale;
  const LockIcon = AppIcons.encrypted;
  const BackIcon = AppIcons.back;
  const WalletIcon = AppIcons.wallet;

  const handleToggleTextScale = () => {
    const next = !isLargeText;
    setIsLargeText(next);
    if (typeof document !== "undefined") {
      if (next) {
        document.documentElement.setAttribute("data-text-scale", "large");
      } else {
        document.documentElement.removeAttribute("data-text-scale");
      }
    }
  };

  // Kunci sesi & langsung tampilkan Mode Penyamaran di root / (tanpa prefix /saku)
  const handleLockToStealth = () => {
    wipeSession();
    activateCamouflage();
    router.replace("/");
  };

  // Logout normal: akhiri sesi dengan tenang & kembali ke landing page awal (tanpa hapus riwayat Chrome / redirect Google)
  const handleNormalLogout = () => {
    wipeSession();
    deactivateCamouflage();
    router.replace("/");
  };

  if (!isAuthorizedSurvivor) {
    return (
      <div className="flex min-h-screen flex-col bg-[var(--paper)] text-[var(--ink)]">
        <header className="border-b border-[var(--hairline)] bg-[#EFE9DD]/90 backdrop-blur-[12px]">
          <div className="mx-auto flex h-[58px] max-w-5xl items-center justify-between px-4 sm:px-6">
            <Link
              href="/"
              className="font-serif text-[19px] font-medium tracking-[-0.01em] text-[var(--ink)]"
            >
              SamarSafe<span className="text-[var(--ink-blue)]">.</span>
            </Link>
            <QuickExitButton compact />
          </div>
        </header>

        <main className="mx-auto flex w-full max-w-md flex-1 items-center px-4 py-12">
          <div className="w-full border border-[var(--hairline-strong)] bg-[var(--paper-sheet)] p-6 sm:p-8">
            <p className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.09em] text-[var(--ink-blue)]">
              <LockIcon className="h-3.5 w-3.5" strokeWidth={ICON_STROKE_WIDTH} />
              BRANKAS TERKUNCI
            </p>
            <h1 className="mt-3 font-serif text-2xl font-medium tracking-[-0.01em] text-[var(--ink)]">
              Verifikasi akses brankas Anda
            </h1>
            <p className="mt-2 font-sans text-sm leading-relaxed text-[var(--ink-secondary)]">
              Untuk melindungi privasi dan berkas terenkripsi AES-256, Anda
              perlu memasukkan alias dan PIN brankas terlebih dahulu sebelum
              membuka halaman ini.
            </p>

            <div className="mt-6 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => setIsUnlockModalOpen(true)}
                className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 border border-[var(--ink)] bg-[var(--ink)] px-5 font-mono text-[11px] font-bold uppercase tracking-[0.09em] text-[var(--paper)] transition-colors hover:bg-[#222D42] cursor-pointer"
              >
                <LockIcon className="h-4 w-4" strokeWidth={ICON_STROKE_WIDTH} />
                Masukkan Alias &amp; PIN Brankas
              </button>

              <Link
                href="/"
                className="inline-flex min-h-[42px] w-full items-center justify-center gap-1.5 border border-[var(--hairline-strong)] px-4 font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--ink)] hover:border-[var(--ink-blue)] hover:text-[var(--ink-blue)]"
              >
                <BackIcon className="h-3.5 w-3.5" strokeWidth={ICON_STROKE_WIDTH} />
                Kembali ke Halaman Awal
              </Link>
            </div>
          </div>
        </main>

        <SecretUnlockModal
          isOpen={isUnlockModalOpen}
          onClose={() => setIsUnlockModalOpen(false)}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--vault-bg)] text-[var(--vault-ink)]">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-[var(--hairline)] bg-[#EFE9DD]/90 backdrop-blur-[12px]">
        <div className="mx-auto flex h-[58px] max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-4">
            <Link
              href="/vault"
              className="font-serif text-[19px] font-medium tracking-[-0.02em] text-[var(--ink)]"
            >
              SamarSafe<span className="text-[var(--ink-blue)]">.</span>
            </Link>

            <span className="hidden items-center gap-2 border border-[var(--ink-blue)]/35 px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.09em] text-[var(--ink-blue)] md:inline-flex">
              <LockIcon className="h-3 w-3" strokeWidth={ICON_STROKE_WIDTH} />
              SESI TERENKRIPSI · AES-256
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleToggleTextScale}
              aria-pressed={isLargeText}
              aria-label={
                isLargeText
                  ? "Kembalikan ukuran teks normal"
                  : "Perbesar ukuran teks untuk keterbacaan"
              }
              title="Ubah ukuran teks (Normal / Besar)"
              className={`inline-flex min-h-[38px] min-w-[44px] items-center justify-center gap-1.5 rounded-none border px-3 font-mono text-[11px] font-bold uppercase tracking-[0.08em] transition-colors cursor-pointer ${
                isLargeText
                  ? "border-[var(--ink-blue)] text-[var(--ink-blue)] bg-[var(--paper-deep)]"
                  : "border-[var(--hairline-strong)] bg-transparent text-[var(--ink)] hover:border-[var(--ink-blue)] hover:text-[var(--ink-blue)]"
              }`}
            >
              <TextScaleIcon className="h-3.5 w-3.5" strokeWidth={ICON_STROKE_WIDTH} />
              <span className="hidden sm:inline">
                {isLargeText ? "TEKS BESAR" : "AA"}
              </span>
            </button>

            <button
              type="button"
              onClick={handleNormalLogout}
              title="Keluar Sesi (Logout) — kembali ke halaman awal tanpa keluar dari situs"
              className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-none border border-[var(--hairline-strong)] bg-transparent px-3 font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--ink)] transition-colors hover:border-[var(--ink-blue)] hover:text-[var(--ink-blue)] cursor-pointer"
            >
              <BackIcon className="h-3.5 w-3.5" strokeWidth={ICON_STROKE_WIDTH} />
              <span className="hidden md:inline">Logout</span>
            </button>

            <QuickExitButton />
          </div>
        </div>

        {/* Mobile horizontal nav */}
        <nav
          aria-label="Navigasi brankas mobile"
          className="flex items-center gap-1 overflow-x-auto border-t border-[var(--vault-border)] bg-[var(--vault-surface)] px-3 py-2 lg:hidden"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = AppIcons[item.iconKey];
            const isActive =
              item.href === "/vault"
                ? pathname === "/vault"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-[var(--radius-sm)] px-3 text-xs font-medium transition-colors ${
                  isActive
                    ? "bg-[var(--vault-primary-soft)] text-[var(--vault-primary)]"
                    : "text-[var(--vault-muted)] hover:bg-[var(--vault-bg)] hover:text-[var(--vault-ink)]"
                }`}
              >
                <Icon className="h-3.5 w-3.5" strokeWidth={ICON_STROKE_WIDTH} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </header>

      {/* Main Shell: Sidebar + Content */}
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 py-6 sm:px-6 lg:grid-cols-12">
        <aside className="hidden lg:col-span-3 lg:block">
          <div className="sticky top-22 flex flex-col justify-between rounded-[var(--radius-md)] border border-[var(--vault-border)] bg-[var(--vault-surface)] p-4 shadow-[var(--shadow-subtle)]">
            <div>
              <p className="px-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--vault-muted)]">
                Navigasi
              </p>
              <nav aria-label="Navigasi brankas" className="mt-2 space-y-1">
                {NAV_ITEMS.map((item) => {
                  const Icon = AppIcons[item.iconKey];
                  const isActive =
                    item.href === "/vault"
                      ? pathname === "/vault"
                      : pathname.startsWith(item.href);

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`flex min-h-[42px] items-center gap-3 rounded-[var(--radius-sm)] px-3 text-sm font-medium transition-colors ${
                        isActive
                          ? "bg-[var(--vault-primary-soft)] text-[var(--vault-primary)]"
                          : "text-[var(--vault-muted)] hover:bg-[var(--vault-bg)] hover:text-[var(--vault-ink)]"
                      }`}
                    >
                      <Icon
                        className="h-4 w-4 shrink-0"
                        strokeWidth={ICON_STROKE_WIDTH}
                      />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </nav>
            </div>

            <div className="mt-6 border-t border-[var(--vault-border)] pt-4">
              <div className="rounded-[var(--radius-sm)] bg-[var(--vault-bg)] p-3 text-xs text-[var(--vault-muted)]">
                <p className="flex items-center gap-1.5 font-semibold text-[var(--vault-ink)]">
                  <LockIcon
                    className="h-3.5 w-3.5 text-[var(--vault-primary)]"
                    strokeWidth={ICON_STROKE_WIDTH}
                  />
                  Privasi Aktif
                </p>
                <p className="mt-1.5">
                  Alias:{" "}
                  <span className="font-medium text-[var(--vault-ink)]">
                    {session.alias ?? "Pengguna Anonim"}
                  </span>
                </p>
                <p className="mt-1">Tanpa Jejak di Perangkat</p>
                <p className="mt-0.5">Kunci otomatis 10 menit</p>
              </div>

              <button
                type="button"
                onClick={handleLockToStealth}
                className="mt-3 flex min-h-[40px] w-full items-center justify-center gap-2 rounded-none border border-[var(--hairline-strong)] bg-[var(--vault-surface)] px-3 text-xs font-medium text-[var(--ink)] hover:border-[var(--ink-blue)] hover:text-[var(--ink-blue)] cursor-pointer"
              >
                <WalletIcon className="h-3.5 w-3.5" strokeWidth={ICON_STROKE_WIDTH} />
                Kunci ke Mode Penyamaran
              </button>

              <button
                type="button"
                onClick={handleNormalLogout}
                className="mt-2 flex min-h-[40px] w-full items-center justify-center gap-2 rounded-none border border-[var(--hairline)] bg-transparent px-3 text-xs font-medium text-[var(--ink-secondary)] hover:border-[var(--ink)] hover:text-[var(--ink)] cursor-pointer"
              >
                <BackIcon className="h-3.5 w-3.5" strokeWidth={ICON_STROKE_WIDTH} />
                Keluar Sesi (Logout)
              </button>
            </div>
          </div>
        </aside>

        <main className="min-w-0 lg:col-span-9">{children}</main>
      </div>
    </div>
  );
}
