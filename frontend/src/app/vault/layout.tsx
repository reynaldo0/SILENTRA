"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { QuickExitButton } from "@/components/vault/QuickExitButton";
import { useAutoLock } from "@/hooks/useAutoLock";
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
  const [isLargeText, setIsLargeText] = useState(false);

  // FR-03.3: Auto-lock kembali ke DapurHarian jika tidak aktif 10 menit
  useAutoLock(true);

  const BrandIcon = AppIcons.vaultBrand;
  const TextScaleIcon = AppIcons.textScale;
  const LockIcon = AppIcons.encrypted;
  const BackIcon = AppIcons.back;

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

  const handleLockToStealth = () => {
    wipeSession();
    router.replace("/saku");
  };

  return (
    <div className="min-h-screen bg-[var(--vault-bg)] text-[var(--vault-ink)]">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-[var(--vault-border)] bg-[var(--vault-surface)]">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Link
              href="/vault"
              className="inline-flex items-center gap-2.5 text-[var(--vault-ink)]"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--vault-primary)] text-white">
                <BrandIcon className="h-5 w-5" strokeWidth={ICON_STROKE_WIDTH} />
              </span>
              <span className="text-base font-semibold tracking-tight">
                SamarSafe
              </span>
            </Link>

            <span className="hidden items-center gap-2 rounded-full border border-[#CCFBF1] bg-[var(--vault-primary-soft)] px-3 py-1 text-xs font-medium text-[var(--vault-primary)] md:inline-flex">
              <span
                className="h-2 w-2 rounded-full bg-[var(--vault-primary)]"
                aria-hidden="true"
              />
              Sesi Terenkripsi (AES-256)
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
              className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-[var(--radius-sm)] border px-3 text-xs font-semibold transition-colors cursor-pointer ${
                isLargeText
                  ? "border-[var(--vault-primary)] bg-[var(--vault-primary-soft)] text-[var(--vault-primary)]"
                  : "border-[var(--vault-border)] bg-[var(--vault-surface)] text-[var(--vault-ink)] hover:bg-[var(--vault-bg)]"
              }`}
            >
              <TextScaleIcon className="h-4 w-4" strokeWidth={ICON_STROKE_WIDTH} />
              <span className="hidden sm:inline">
                {isLargeText ? "Teks Besar" : "Aa"}
              </span>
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
                <p className="mt-1">Tanpa Cookies • In-Memory Only</p>
                <p className="mt-0.5">Auto-lock 10 menit</p>
              </div>

              <button
                type="button"
                onClick={handleLockToStealth}
                className="mt-3 flex min-h-[40px] w-full items-center justify-center gap-2 rounded-[var(--radius-sm)] border border-[var(--vault-border)] bg-[var(--vault-surface)] px-3 text-xs font-medium text-[var(--vault-muted)] hover:bg-[var(--vault-bg)] hover:text-[var(--vault-ink)] cursor-pointer"
              >
                <BackIcon className="h-3.5 w-3.5" strokeWidth={ICON_STROKE_WIDTH} />
                Kunci ke Mode Kamuflase
              </button>
            </div>
          </div>
        </aside>

        <main className="min-w-0 lg:col-span-9">{children}</main>
      </div>
    </div>
  );
}
