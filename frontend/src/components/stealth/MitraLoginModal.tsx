"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { useVaultAuth } from "@/hooks/useVaultAuth";
import { AppIcons, ICON_STROKE_WIDTH } from "@/lib/icon-map";

interface MitraLoginModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function MitraLoginModal({ isOpen, onClose }: MitraLoginModalProps) {
  const router = useRouter();
  const { staffLogin } = useVaultAuth();

  const [roleTab, setRoleTab] = useState<"mitra" | "supervisor">("mitra");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const LockIcon = AppIcons.encrypted;
  const OrgIcon = AppIcons.organization;

  useEffect(() => {
    if (!isOpen) {
      setEmail("");
      setPassword("");
      setError(null);
      setIsSubmitting(false);
    }
  }, [isOpen]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);

    const res = await staffLogin(email, password);
    setIsSubmitting(false);

    if (!res.ok) {
      setError(res.error ?? "Email atau kata sandi tidak sesuai.");
      return;
    }

    onClose();
    router.replace("/mitra/dashboard");
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Akses Portal Pendamping & Supervisor"
      description="Masuk menggunakan akun resmi lembaga pendamping terverifikasi atau akun supervisor layanan."
    >
      <div className="mb-5 flex items-center gap-2 border border-[var(--ink-blue)]/35 bg-[var(--paper-deep)] px-3.5 py-2.5 font-sans text-xs leading-relaxed text-[var(--ink)]">
        <OrgIcon
          className="h-4 w-4 shrink-0 text-[var(--ink-blue)]"
          strokeWidth={ICON_STROKE_WIDTH}
        />
        <span>
          {roleTab === "mitra"
            ? "Pendamping hanya dapat melihat berkas yang diizinkan secara sadar oleh penyintas."
            : "Supervisor hanya mengelola verifikasi mitra dan kode rujukan tanpa akses ke berkas bukti."}
        </span>
      </div>

      <div
        role="tablist"
        aria-label="Jenis akun portal mitra"
        className="mb-5 grid grid-cols-2 border border-[var(--hairline-strong)] bg-[var(--paper-deep)]"
      >
        <button
          type="button"
          role="tab"
          aria-selected={roleTab === "mitra"}
          onClick={() => {
            setRoleTab("mitra");
            setError(null);
          }}
          className={`min-h-[40px] font-mono text-[11px] font-bold uppercase tracking-[0.09em] transition-colors cursor-pointer ${
            roleTab === "mitra"
              ? "bg-[var(--paper-sheet)] text-[var(--ink-blue)] border-b-2 border-[var(--ink-blue)]"
              : "text-[var(--ink-secondary)] hover:text-[var(--ink)]"
          }`}
        >
          Staf Pendamping
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={roleTab === "supervisor"}
          onClick={() => {
            setRoleTab("supervisor");
            setError(null);
          }}
          className={`min-h-[40px] border-l border-[var(--hairline)] font-mono text-[11px] font-bold uppercase tracking-[0.09em] transition-colors cursor-pointer ${
            roleTab === "supervisor"
              ? "bg-[var(--paper-sheet)] text-[var(--ink-blue)] border-b-2 border-[var(--ink-blue)]"
              : "text-[var(--ink-secondary)] hover:text-[var(--ink)]"
          }`}
        >
          Supervisor
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="modal-staff-email"
            className="block text-sm font-medium text-[var(--ink)]"
          >
            {roleTab === "mitra" ? "Email Resmi Lembaga" : "Email Supervisor"}
          </label>
          <input
            id="modal-staff-email"
            type="email"
            required
            autoComplete="username"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder={
              roleTab === "mitra"
                ? "nama@lembaga.org"
                : "admin@silentra.id"
            }
            className="mt-1.5 w-full rounded-none border border-[var(--hairline-strong)] bg-[var(--paper-sheet)] px-3.5 py-2.5 text-sm text-[var(--ink)] focus:border-[var(--ink-blue)] focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="modal-staff-password"
            className="block text-sm font-medium text-[var(--ink)]"
          >
            Kata Sandi
          </label>
          <input
            id="modal-staff-password"
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Masukkan kata sandi akun"
            className="mt-1.5 w-full rounded-none border border-[var(--hairline-strong)] bg-[var(--paper-sheet)] px-3.5 py-2.5 font-mono text-sm text-[var(--ink)] focus:border-[var(--ink-blue)] focus:outline-none"
          />
        </div>

        {error && (
          <p
            role="alert"
            className="border border-[var(--danger-crimson)]/40 bg-[var(--danger-tint)] px-3 py-2 text-xs text-[var(--danger-crimson)]"
          >
            {error}
          </p>
        )}

        <div className="flex items-center justify-end gap-2 pt-1">
          <Button variant="vault-outline" onClick={onClose}>
            Batal
          </Button>
          <Button
            type="submit"
            variant="vault-primary"
            disabled={isSubmitting}
          >
            <LockIcon className="h-4 w-4" strokeWidth={ICON_STROKE_WIDTH} />
            {isSubmitting ? "Memverifikasi..." : "Masuk Portal"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
