import Link from "next/link";
import { AppIcons, ICON_STROKE_WIDTH } from "@/lib/icon-map";

export function StealthHeader() {
  const BrandIcon = AppIcons.stealthBrand;

  return (
    <header className="sticky top-0 z-30 border-b border-[var(--stealth-border)] bg-[var(--stealth-bg)]">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="inline-flex items-center gap-2.5 text-[var(--stealth-ink)]"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--stealth-accent)] text-white">
            <BrandIcon className="h-5 w-5" strokeWidth={ICON_STROKE_WIDTH} />
          </span>
          <span className="font-serif text-xl font-semibold tracking-tight">
            DapurHarian
          </span>
        </Link>

        <nav aria-label="Navigasi utama" className="hidden items-center gap-7 sm:flex">
          <Link
            href="/#koleksi-resep"
            className="text-sm font-medium text-[var(--stealth-ink)] hover:text-[var(--stealth-accent)] transition-colors"
          >
            Resep Harian
          </Link>
          <Link
            href="/#bahan-lokal"
            className="text-sm font-medium text-[var(--stealth-muted)] hover:text-[var(--stealth-accent)] transition-colors"
          >
            Bahan Lokal
          </Link>
          <Link
            href="/#tips-masak"
            className="text-sm font-medium text-[var(--stealth-muted)] hover:text-[var(--stealth-accent)] transition-colors"
          >
            Tips Masak
          </Link>
        </nav>

        <Link
          href="/#koleksi-resep"
          className="text-sm font-medium text-[var(--stealth-accent)] hover:text-[var(--stealth-accent-hover)] sm:hidden"
        >
          Resep
        </Link>
      </div>
    </header>
  );
}
