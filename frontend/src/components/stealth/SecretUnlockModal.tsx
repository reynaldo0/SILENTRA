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
  alias: z.string().trim().min(3, "Masukkan alias brankas minimal 3 karakter."),
  pin: z.string().trim().min(6, "Masukkan PIN atau frasa sandi minimal 6 karakter."),
});

const registerSchema = z
  .object({
    accessCode: z
      .string()
      .trim()
      .min(4, "Masukkan kode rujukan resmi dari lembaga mitra."),
    alias: z
      .string()
      .trim()
      .min(3, "Gunakan nama samaran minimal 3 karakter.")
      .max(40, "Nama samaran maksimal 40 karakter."),
    pin: z
      .string()
      .trim()
      .min(8, "Buat PIN atau frasa sandi kuat minimal 8 karakter."),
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
  const { unlockWithCredentials, registerVault } = useVaultAuth();
  const [mode, setMode] = useState<"unlock" | "register">("unlock");
  const [serverError, setServerError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [issuedRecoveryKey, setIssuedRecoveryKey] = useState<string | null>(null);

  const ShieldIcon = AppIcons.vaultBrand;
  const LockIcon = AppIcons.encrypted;
  const KeyIcon = AppIcons.key;

  const unlockForm = useForm<UnlockFormValues>({
    resolver: zodResolver(unlockSchema),
    defaultValues: { alias: "", pin: prefilledPin },
  });

  const registerForm = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { accessCode: "", alias: "", pin: "", confirmPin: "" },
  });

  useEffect(() => {
    if (isOpen && prefilledPin) {
      unlockForm.setValue("pin", prefilledPin);
    }
    if (!isOpen) {
      setServerError(null);
      setIssuedRecoveryKey(null);
      setIsSubmitting(false);
      unlockForm.reset({ alias: "", pin: "" });
      registerForm.reset({ accessCode: "", alias: "", pin: "", confirmPin: "" });
    }
  }, [isOpen, prefilledPin, unlockForm, registerForm]);

  const handleUnlockSubmit = async (values: UnlockFormValues) => {
    setServerError(null);
    setIsSubmitting(true);
    const result = await unlockWithCredentials(values.alias, values.pin);
    setIsSubmitting(false);

    if (!result.ok) {
      setServerError(result.error ?? "Gagal membuka brankas.");
      return;
    }
    onClose();
    router.replace("/vault");
  };

  const handleRegisterSubmit = async (values: RegisterFormValues) => {
    setServerError(null);
    setIsSubmitting(true);
    const result = await registerVault(
      values.accessCode,
      values.alias,
      values.pin,
    );
    setIsSubmitting(false);

    if (!result.ok) {
      setServerError(result.error ?? "Gagal mengaktifkan brankas baru.");
      return;
    }

    if (result.recoveryKey) {
      setIssuedRecoveryKey(result.recoveryKey);
      return;
    }

    onClose();
    router.replace("/vault");
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Akses Ruang Aman SILENTRA"
      description="Sesi Anda tidak meninggalkan jejak di perangkat dan langsung bersih saat Anda keluar."
    >
      {issuedRecoveryKey ? (
        <div className="space-y-4">
          <div className="rounded-[var(--radius-sm)] border border-[#FDE68A] bg-[var(--vault-warning-soft)] p-4 text-xs leading-relaxed text-[var(--vault-warning)]">
            <p className="flex items-center gap-1.5 font-semibold">
              <KeyIcon className="h-4 w-4" strokeWidth={ICON_STROKE_WIDTH} />
              Catat Kode Pemulihan (Ditampilkan 1 Kali)
            </p>
            <p className="mt-1.5">
              Simpan kode ini di tempat pribadi yang aman. SILENTRA tidak
              meminta email atau nomor HP Anda sehingga kode ini hanya muncul
              sekali saat aktivasi.
            </p>
            <p className="mt-3 rounded border border-[#F59E0B]/40 bg-white px-3 py-2 text-center font-mono text-base font-semibold tracking-wider text-[var(--vault-ink)]">
              {issuedRecoveryKey}
            </p>
          </div>

          <div className="flex justify-end">
            <Button
              variant="vault-primary"
              onClick={() => {
                onClose();
                router.replace("/vault");
              }}
            >
              Saya Sudah Mencatat — Masuk Brankas
            </Button>
          </div>
        </div>
      ) : (
        <>
          <div className="mb-5 flex items-center gap-2 border border-[var(--ink-blue)]/35 bg-[var(--paper-deep)] px-3.5 py-2.5 font-sans text-xs leading-relaxed text-[var(--ink)]">
            <ShieldIcon className="h-4 w-4 shrink-0 text-[var(--ink-blue)]" strokeWidth={ICON_STROKE_WIDTH} />
            <span>
              Tanpa jejak di perangkat. Tekan <kbd className="border border-[var(--hairline-strong)] px-1 font-mono font-bold">ESC</kbd> 2x kapan saja untuk keluar seketika.
            </span>
          </div>

          <div
            role="tablist"
            aria-label="Mode akses brankas"
            className="mb-5 grid grid-cols-2 border border-[var(--hairline-strong)] bg-[var(--paper-deep)]"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === "unlock"}
              onClick={() => {
                setMode("unlock");
                setServerError(null);
              }}
              className={`min-h-[40px] font-mono text-[11px] font-bold uppercase tracking-[0.09em] transition-colors cursor-pointer ${
                mode === "unlock"
                  ? "bg-[var(--paper-sheet)] text-[var(--ink-blue)] border-b-2 border-[var(--ink-blue)]"
                  : "text-[var(--ink-secondary)] hover:text-[var(--ink)]"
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
              className={`min-h-[40px] border-l border-[var(--hairline)] font-mono text-[11px] font-bold uppercase tracking-[0.09em] transition-colors cursor-pointer ${
                mode === "register"
                  ? "bg-[var(--paper-sheet)] text-[var(--ink-blue)] border-b-2 border-[var(--ink-blue)]"
                  : "text-[var(--ink-secondary)] hover:text-[var(--ink)]"
              }`}
            >
              Aktivasi Baru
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
                  htmlFor="vault-unlock-alias"
                  className="block text-sm font-medium text-[var(--vault-ink)]"
                >
                  Alias / Kode Brankas
                </label>
                <input
                  id="vault-unlock-alias"
                  type="text"
                  autoComplete="off"
                  placeholder="Masukkan alias brankas Anda"
                  {...unlockForm.register("alias")}
                  className="mt-1.5 w-full rounded-[var(--radius-sm)] border border-[var(--vault-border)] bg-[var(--vault-surface)] px-3.5 py-2.5 text-sm text-[var(--vault-ink)] focus:border-[var(--vault-primary)] focus:outline-none"
                />
                {unlockForm.formState.errors.alias && (
                  <p className="mt-1.5 text-xs text-[var(--vault-danger)]">
                    {unlockForm.formState.errors.alias.message}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="vault-pin"
                  className="block text-sm font-medium text-[var(--vault-ink)]"
                >
                  PIN atau Frasa Sandi
                </label>
                <input
                  id="vault-pin"
                  type="password"
                  autoComplete="off"
                  placeholder="Masukkan PIN pribadi Anda"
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
                <Button
                  type="submit"
                  variant="vault-primary"
                  disabled={isSubmitting}
                >
                  <LockIcon className="h-4 w-4" strokeWidth={ICON_STROKE_WIDTH} />
                  {isSubmitting ? "Memverifikasi..." : "Masuk Brankas"}
                </Button>
              </div>
            </form>
          ) : (
            <form
              onSubmit={registerForm.handleSubmit(handleRegisterSubmit)}
              className="space-y-3.5"
              noValidate
            >
              <div>
                <label
                  htmlFor="vault-access-code"
                  className="block text-sm font-medium text-[var(--vault-ink)]"
                >
                  Kode Rujukan Mitra
                </label>
                <input
                  id="vault-access-code"
                  type="text"
                  autoComplete="off"
                  placeholder="Kode dari SAPA 129 / LBH / SAFEnet"
                  {...registerForm.register("accessCode")}
                  className="mt-1.5 w-full rounded-[var(--radius-sm)] border border-[var(--vault-border)] bg-[var(--vault-surface)] px-3.5 py-2.5 font-mono text-sm uppercase text-[var(--vault-ink)] focus:border-[var(--vault-primary)] focus:outline-none"
                />
                {registerForm.formState.errors.accessCode && (
                  <p className="mt-1 text-xs text-[var(--vault-danger)]">
                    {registerForm.formState.errors.accessCode.message}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="vault-alias"
                  className="block text-sm font-medium text-[var(--vault-ink)]"
                >
                  Nama Samaran (Alias Anonim)
                </label>
                <input
                  id="vault-alias"
                  type="text"
                  autoComplete="off"
                  placeholder="Tanpa nama asli, email, atau nomor HP"
                  {...registerForm.register("alias")}
                  className="mt-1.5 w-full rounded-[var(--radius-sm)] border border-[var(--vault-border)] bg-[var(--vault-surface)] px-3.5 py-2.5 text-sm text-[var(--vault-ink)] focus:border-[var(--vault-primary)] focus:outline-none"
                />
                {registerForm.formState.errors.alias && (
                  <p className="mt-1 text-xs text-[var(--vault-danger)]">
                    {registerForm.formState.errors.alias.message}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="vault-new-pin"
                  className="block text-sm font-medium text-[var(--vault-ink)]"
                >
                  PIN / Frasa Sandi Kuat
                </label>
                <input
                  id="vault-new-pin"
                  type="password"
                  autoComplete="new-password"
                  placeholder="Minimal 8 karakter"
                  {...registerForm.register("pin")}
                  className="mt-1.5 w-full rounded-[var(--radius-sm)] border border-[var(--vault-border)] bg-[var(--vault-surface)] px-3.5 py-2.5 font-mono text-sm text-[var(--vault-ink)] focus:border-[var(--vault-primary)] focus:outline-none"
                />
                {registerForm.formState.errors.pin && (
                  <p className="mt-1 text-xs text-[var(--vault-danger)]">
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
                  <p className="mt-1 text-xs text-[var(--vault-danger)]">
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
                <Button
                  type="submit"
                  variant="vault-primary"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? "Mengaktifkan..." : "Aktivasi Brankas"}
                </Button>
              </div>
            </form>
          )}
        </>
      )}
    </Modal>
  );
}
