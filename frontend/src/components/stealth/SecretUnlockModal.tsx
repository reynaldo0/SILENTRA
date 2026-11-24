"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { useVaultAuth } from "@/hooks/useVaultAuth";
import { AppIcons, ICON_STROKE_WIDTH } from "@/lib/icon-map";

const unlockSchema = z.object({
  pin: z
    .string()
    .trim()
    .min(6, "Masukkan minimal 6 karakter PIN atau frasa sandi."),
});

const registerSchema = z
  .object({
    alias: z
      .string()
      .trim()
      .min(3, "Gunakan nama samaran minimal 3 karakter.")
      .max(40, "Nama samaran maksimal 40 karakter."),
    pin: z
      .string()
      .trim()
      .min(6, "Buat PIN atau frasa sandi minimal 6 karakter."),
    confirmPin: z.string().trim(),
  })
  .refine((data) => data.pin === data.confirmPin, {
    path: ["confirmPin"],
    message: "Konfirmasi PIN tidak cocok.",
  });

type UnlockFormValues = z.infer<typeof unlockSchema>;
type RegisterFormValues = z.infer<typeof registerSchema>;

interface SecretUnlockModalProps {
  isOpen: boolean;
  onClose: () => void;
  prefilledPin?: string;
}

export function SecretUnlockModal({
  isOpen,
  onClose,
  prefilledPin = "",
}: SecretUnlockModalProps) {
  const router = useRouter();
  const { unlockWithPin, registerVault } = useVaultAuth();
  const [mode, setMode] = useState<"unlock" | "register">("unlock");
  const [serverError, setServerError] = useState<string | null>(null);

  const ShieldIcon = AppIcons.vaultBrand;
  const LockIcon = AppIcons.encrypted;

  const unlockForm = useForm<UnlockFormValues>({
    resolver: zodResolver(unlockSchema),
    defaultValues: { pin: prefilledPin },
  });

  const registerForm = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { alias: "", pin: "", confirmPin: "" },
  });

  useEffect(() => {
    if (isOpen && prefilledPin) {
      unlockForm.setValue("pin", prefilledPin);
    }
    if (!isOpen) {
      setServerError(null);
      unlockForm.reset({ pin: "" });
      registerForm.reset({ alias: "", pin: "", confirmPin: "" });
    }
  }, [isOpen, prefilledPin, unlockForm, registerForm]);

  const handleUnlockSubmit = (values: UnlockFormValues) => {
    setServerError(null);
    const result = unlockWithPin(values.pin);
    if (!result.ok) {
      setServerError(result.error ?? "Gagal membuka brankas.");
      return;
    }
    onClose();
    router.push("/vault");
  };

  const handleRegisterSubmit = (values: RegisterFormValues) => {
    setServerError(null);
    const result = registerVault(values.alias, values.pin);
    if (!result.ok) {
      setServerError(result.error ?? "Gagal membuat brankas baru.");
      return;
    }
    onClose();
    router.push("/vault");
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Akses Ruang Aman SamarSafe"
      description="Sesi hanya tersimpan di memori sementara dan langsung hilang saat Anda keluar."
    >
      <div className="mb-5 flex items-center gap-2 rounded-[var(--radius-sm)] border border-[#CCFBF1] bg-[var(--vault-primary-soft)] px-3 py-2.5 text-xs text-[var(--vault-primary)]">
        <ShieldIcon className="h-4 w-4 shrink-0" strokeWidth={ICON_STROKE_WIDTH} />
        <span>
          Tanpa cookie permanen. Tekan <kbd className="font-mono font-semibold">ESC</kbd> 2x kapan saja untuk keluar instan.
        </span>
      </div>

      <div
        role="tablist"
        aria-label="Mode akses brankas"
        className="mb-5 grid grid-cols-2 rounded-[var(--radius-sm)] border border-[var(--vault-border)] bg-[var(--vault-bg)] p-1"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mode === "unlock"}
          onClick={() => {
            setMode("unlock");
            setServerError(null);
          }}
          className={`min-h-[38px] rounded-[var(--radius-sm)] text-sm font-medium transition-colors cursor-pointer ${
            mode === "unlock"
              ? "bg-[var(--vault-surface)] text-[var(--vault-ink)] shadow-[var(--shadow-subtle)]"
              : "text-[var(--vault-muted)] hover:text-[var(--vault-ink)]"
          }`}
        >
          Buka Brankas
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "register"}
          onClick={() => {
            setMode("register");
            setServerError(null);
          }}
          className={`min-h-[38px] rounded-[var(--radius-sm)] text-sm font-medium transition-colors cursor-pointer ${
            mode === "register"
              ? "bg-[var(--vault-surface)] text-[var(--vault-ink)] shadow-[var(--shadow-subtle)]"
              : "text-[var(--vault-muted)] hover:text-[var(--vault-ink)]"
          }`}
        >
          Buat Baru (Anonim)
        </button>
      </div>

      {mode === "unlock" ? (
        <form
          onSubmit={unlockForm.handleSubmit(handleUnlockSubmit)}
          className="space-y-4"
          noValidate
        >
          <div>
            <label
              htmlFor="vault-pin"
              className="block text-sm font-medium text-[var(--vault-ink)]"
            >
              PIN 6 Digit atau Frasa Sandi
            </label>
            <input
              id="vault-pin"
              type="password"
              autoComplete="off"
              placeholder="Contoh demo: 882910"
              {...unlockForm.register("pin")}
              className="mt-1.5 w-full rounded-[var(--radius-sm)] border border-[var(--vault-border)] bg-[var(--vault-surface)] px-3.5 py-2.5 font-mono text-sm text-[var(--vault-ink)] focus:border-[var(--vault-primary)] focus:outline-none"
            />
            {unlockForm.formState.errors.pin && (
              <p className="mt-1.5 text-xs text-[var(--vault-danger)]">
                {unlockForm.formState.errors.pin.message}
              </p>
            )}
          </div>

          {serverError && (
            <p
              role="alert"
              className="rounded-[var(--radius-sm)] border border-[#FECACA] bg-[var(--vault-danger-soft)] px-3 py-2 text-xs text-[var(--vault-danger)]"
            >
              {serverError}
            </p>
          )}

          <div className="flex items-center justify-end gap-2 pt-1">
            <Button variant="vault-outline" onClick={onClose}>
              Batal
            </Button>
            <Button type="submit" variant="vault-primary">
              <LockIcon className="h-4 w-4" strokeWidth={ICON_STROKE_WIDTH} />
              Masuk Brankas
            </Button>
          </div>
        </form>
      ) : (
        <form
          onSubmit={registerForm.handleSubmit(handleRegisterSubmit)}
          className="space-y-4"
          noValidate
        >
          <div>
            <label
              htmlFor="vault-alias"
              className="block text-sm font-medium text-[var(--vault-ink)]"
            >
              Nama Samaran (Alias)
            </label>
            <input
              id="vault-alias"
              type="text"
              autoComplete="off"
              placeholder="Tidak perlu nama asli atau email"
              {...registerForm.register("alias")}
              className="mt-1.5 w-full rounded-[var(--radius-sm)] border border-[var(--vault-border)] bg-[var(--vault-surface)] px-3.5 py-2.5 text-sm text-[var(--vault-ink)] focus:border-[var(--vault-primary)] focus:outline-none"
            />
            {registerForm.formState.errors.alias && (
              <p className="mt-1.5 text-xs text-[var(--vault-danger)]">
                {registerForm.formState.errors.alias.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="vault-new-pin"
              className="block text-sm font-medium text-[var(--vault-ink)]"
            >
              PIN / Frasa Sandi Baru
            </label>
            <input
              id="vault-new-pin"
              type="password"
              autoComplete="new-password"
              placeholder="Minimal 6 karakter"
              {...registerForm.register("pin")}
              className="mt-1.5 w-full rounded-[var(--radius-sm)] border border-[var(--vault-border)] bg-[var(--vault-surface)] px-3.5 py-2.5 font-mono text-sm text-[var(--vault-ink)] focus:border-[var(--vault-primary)] focus:outline-none"
            />
            {registerForm.formState.errors.pin && (
              <p className="mt-1.5 text-xs text-[var(--vault-danger)]">
                {registerForm.formState.errors.pin.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="vault-confirm-pin"
              className="block text-sm font-medium text-[var(--vault-ink)]"
            >
              Ulangi PIN / Frasa Sandi
            </label>
            <input
              id="vault-confirm-pin"
              type="password"
              autoComplete="new-password"
              placeholder="Ketik ulang PIN Anda"
              {...registerForm.register("confirmPin")}
              className="mt-1.5 w-full rounded-[var(--radius-sm)] border border-[var(--vault-border)] bg-[var(--vault-surface)] px-3.5 py-2.5 font-mono text-sm text-[var(--vault-ink)] focus:border-[var(--vault-primary)] focus:outline-none"
            />
            {registerForm.formState.errors.confirmPin && (
              <p className="mt-1.5 text-xs text-[var(--vault-danger)]">
                {registerForm.formState.errors.confirmPin.message}
              </p>
            )}
          </div>

          {serverError && (
            <p
              role="alert"
              className="rounded-[var(--radius-sm)] border border-[#FECACA] bg-[var(--vault-danger-soft)] px-3 py-2 text-xs text-[var(--vault-danger)]"
            >
              {serverError}
            </p>
          )}

          <div className="flex items-center justify-end gap-2 pt-1">
            <Button variant="vault-outline" onClick={onClose}>
              Batal
            </Button>
            <Button type="submit" variant="vault-primary">
              Buat &amp; Masuk Brankas
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
}
