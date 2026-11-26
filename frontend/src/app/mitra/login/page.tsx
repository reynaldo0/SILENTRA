"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useVaultAuth } from "@/hooks/useVaultAuth";
import { AppIcons, ICON_STROKE_WIDTH } from "@/lib/icon-map";

export default function MitraLoginPage() {
  const router = useRouter();
  const { staffLogin } = useVaultAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const LockIcon = AppIcons.encrypted;
  const OrgIcon = AppIcons.organization;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);

    const res = await staffLogin(email, password);
    setIsSubmitting(false);

    if (!res.ok) {
      setError(res.error ?? "Gagal masuk ke portal mitra.");
      return;
    }

    router.push("/mitra/dashboard");
  };

  return (
    <div className="flex min-h-screen flex-col bg-[var(--vault-bg)] text-[var(--vault-ink)]">
      <header className="border-b border-[var(--hairline)] bg-[#EFE9DD]/90 backdrop-blur-[12px]">
        <div className="mx-auto flex h-[58px] max-w-5xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="font-serif text-[19px] font-medium tracking-[-0.02em] text-[var(--ink)]"
            >
              SamarSafe<span className="text-[var(--ink-blue)]">.</span>
            </Link>
            <span className="hidden font-mono text-[10px] font-bold uppercase tracking-[0.09em] text-[var(--ink-muted)] sm:inline">
              PORTAL LEMBAGA PENDAMPING
            </span>
          </div>

          <Link
            href="/verify"
            className="font-mono text-[11px] font-bold uppercase tracking-[0.09em] text-[var(--ink-blue)] hover:underline"
          >
            Cek Keaslian SHA-256
          </Link>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-md flex-1 items-center px-4 py-12">
        <div className="w-full rounded-none border border-[var(--hairline-strong)] bg-[var(--paper-sheet)] p-6 sm:p-8">
          <Badge tone="vault-primary">
            <OrgIcon className="h-3.5 w-3.5" strokeWidth={ICON_STROKE_WIDTH} />
            AKSES KHUSUS PENDAMPING RESMI
          </Badge>

          <h1 className="mt-4 font-serif text-2xl font-medium tracking-[-0.01em] text-[var(--ink)]">
            Masuk portal{" "}
            <span className="text-[var(--ink-blue)]">
              pendamping &amp; pengelola
            </span>
          </h1>
          <p className="mt-2 font-sans text-sm leading-relaxed text-[var(--ink-secondary)]">
            Khusus staf lembaga pendamping terverifikasi (LBH, UPTD PPA,
            SAFEnet) serta pengelola layanan.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="staff-email"
                className="block text-xs font-medium text-[var(--vault-ink)]"
              >
                Email Resmi Lembaga / Admin
              </label>
              <input
                id="staff-email"
                type="email"
                required
                autoComplete="username"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="nama@lembaga.org"
                className="mt-1.5 min-h-[44px] w-full rounded-[var(--radius-sm)] border border-[var(--vault-border)] bg-[var(--vault-surface)] px-3.5 text-sm text-[var(--vault-ink)] focus:border-[var(--vault-primary)] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="staff-password"
                className="block text-xs font-medium text-[var(--vault-ink)]"
              >
                Kata Sandi
              </label>
              <input
                id="staff-password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Masukkan kata sandi staf"
                className="mt-1.5 min-h-[44px] w-full rounded-[var(--radius-sm)] border border-[var(--vault-border)] bg-[var(--vault-surface)] px-3.5 font-mono text-sm text-[var(--vault-ink)] focus:border-[var(--vault-primary)] focus:outline-none"
              />
            </div>

            {error && (
              <p
                role="alert"
                className="rounded-[var(--radius-sm)] border border-[#FECACA] bg-[var(--vault-danger-soft)] px-3 py-2 text-xs text-[var(--vault-danger)]"
              >
                {error}
              </p>
            )}

            <Button
              type="submit"
              variant="vault-primary"
              disabled={isSubmitting}
              className="w-full"
            >
              <LockIcon className="h-4 w-4" strokeWidth={ICON_STROKE_WIDTH} />
              {isSubmitting ? "Memverifikasi..." : "Masuk Portal"}
            </Button>
          </form>
        </div>
      </main>
    </div>
  );
}
