"use client";

import { useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { QuickExitButton } from "@/components/vault/QuickExitButton";
import { useVaultData } from "@/hooks/useVaultData";
import { apiRequest } from "@/lib/api-client";
import { computeFileSha256, formatUtcTimestamp } from "@/lib/crypto-client";
import { AppIcons, ICON_STROKE_WIDTH } from "@/lib/icon-map";
import type { EvidenceItem } from "@/types/vault";

interface VerificationResult {
  status: "verified" | "mismatch";
  computedHash: string;
  matchedEvidence?: EvidenceItem;
  checkedFilename?: string;
}

export default function PublicVerifyPage() {
  const { findEvidenceByHash } = useVaultData();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [manualHash, setManualHash] = useState("");
  const [isChecking, setIsChecking] = useState(false);
  const [result, setResult] = useState<VerificationResult | null>(null);

  const UploadIcon = AppIcons.upload;
  const VerifiedIcon = AppIcons.verified;
  const TamperedIcon = AppIcons.tampered;
  const FingerprintIcon = AppIcons.hashFingerprint;
  const BackIcon = AppIcons.back;

  const handleVerify = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsChecking(true);

    try {
      let targetHash = manualHash.trim().toLowerCase();
      let checkedFilename: string | undefined;

      if (selectedFile) {
        targetHash = await computeFileSha256(selectedFile);
        checkedFilename = selectedFile.name;
      }

      if (!targetHash) {
        setIsChecking(false);
        return;
      }

      try {
        const formData = new FormData();
        if (selectedFile) {
          formData.append("file", selectedFile);
        } else {
          formData.append("sha256_hash", targetHash);
        }
        const apiRes = await apiRequest<{
          verified: boolean;
          computed_sha256: string;
          evidence_code: string | null;
          original_filename: string | null;
          sealed_at_utc: string | null;
        }>("/verify", { method: "POST", body: formData });

        if (apiRes.verified) {
          setResult({
            status: "verified",
            computedHash: apiRes.computed_sha256,
            checkedFilename,
            matchedEvidence: {
              id: "remote",
              evidenceCode: apiRes.evidence_code ?? "EVD-VERIFIED",
              originalFilename: apiRes.original_filename ?? checkedFilename ?? "File",
              mimeType: "application/octet-stream",
              fileSizeBytes: 0,
              sha256Hash: apiRes.computed_sha256,
              category: "KBGO",
              description: "",
              sealedAtUtc: apiRes.sealed_at_utc ?? new Date().toISOString(),
            },
          });
          return;
        }
      } catch {
        // Fallback ke verifikasi in-memory bila backend tidak aktif
      }

      const matched = findEvidenceByHash(targetHash);
      setResult({
        status: matched ? "verified" : "mismatch",
        computedHash: targetHash,
        matchedEvidence: matched,
        checkedFilename,
      });
    } finally {
      setIsChecking(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--vault-bg)] text-[var(--vault-ink)]">
      <header className="sticky top-0 z-30 border-b border-[var(--hairline)] bg-[#EFE9DD]/90 backdrop-blur-[12px]">
        <div className="mx-auto flex h-[58px] max-w-5xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="font-serif text-[19px] font-medium tracking-[-0.02em] text-[var(--ink)]"
            >
              SamarSafe<span className="text-[var(--ink-blue)]">.</span>
            </Link>
            <span className="hidden font-mono text-[10px] font-bold uppercase tracking-[0.09em] text-[var(--ink-muted)] sm:inline">
              PORTAL VERIFIKASI PUBLIK SHA-256
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/vault"
              className="hidden min-h-[38px] items-center gap-1.5 rounded-none border border-[var(--hairline-strong)] px-3.5 font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--ink)] hover:border-[var(--ink-blue)] hover:text-[var(--ink-blue)] sm:inline-flex"
            >
              <BackIcon className="h-3.5 w-3.5" strokeWidth={ICON_STROKE_WIDTH} />
              Kembali ke Brankas
            </Link>
            <QuickExitButton compact />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <div className="space-y-6">
          <div className="border-b border-[var(--hairline)] pb-6">
            <Badge tone="vault-primary">AKSES PUBLIK — TANPA LOGIN BRANKAS</Badge>
            <h1 className="mt-4 font-serif text-3xl font-medium tracking-[-0.01em] text-[var(--ink)] sm:text-4xl">
              Verifikasi keutuhan{" "}
              <span className="text-[var(--ink-blue)]">
                bukti digital (SHA-256)
              </span>
            </h1>
            <p className="mt-3 font-sans text-sm leading-relaxed text-[var(--ink-secondary)]">
              Diperuntukkan bagi pendamping hukum, LBH, atau penyidik untuk
              memastikan bahwa salinan file bukti tidak mengalami perubahan satu
              byte pun sejak tanggal pengamanan.
            </p>
          </div>

          <form
            onSubmit={handleVerify}
            className="rounded-[var(--radius-md)] border border-[var(--vault-border)] bg-[var(--vault-surface)] p-6 shadow-[var(--shadow-subtle)]"
          >
            <div>
              <label
                htmlFor="verify-file-input"
                className="block text-sm font-medium text-[var(--vault-ink)]"
              >
                1. Unggah Salinan File Bukti Asli
              </label>
              <div className="mt-2 flex flex-col items-center justify-center rounded-[var(--radius-md)] border border-dashed border-[var(--vault-border)] bg-[var(--vault-bg)] px-4 py-6 text-center">
                <input
                  ref={fileInputRef}
                  id="verify-file-input"
                  type="file"
                  onChange={(event) => {
                    setSelectedFile(event.target.files?.[0] ?? null);
                    setResult(null);
                  }}
                  className="sr-only"
                />
                <UploadIcon
                  className="h-6 w-6 text-[var(--vault-primary)]"
                  strokeWidth={ICON_STROKE_WIDTH}
                />
                <p className="mt-2 text-sm text-[var(--vault-ink)]">
                  {selectedFile ? (
                    <strong className="font-semibold">{selectedFile.name}</strong>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="font-medium text-[var(--vault-primary)] underline cursor-pointer"
                      >
                        Pilih file dari perangkat
                      </button>{" "}
                      untuk dihitung sidik jari SHA-256 secara lokal
                    </>
                  )}
                </p>
                {selectedFile && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedFile(null);
                      if (fileInputRef.current) fileInputRef.current.value = "";
                    }}
                    className="mt-1.5 text-xs text-[var(--vault-muted)] underline cursor-pointer"
                  >
                    Hapus file terpilih
                  </button>
                )}
              </div>
            </div>

            <div className="mt-5">
              <label
                htmlFor="verify-hash-input"
                className="block text-sm font-medium text-[var(--vault-ink)]"
              >
                2. Atau Tempel Kode Hash SHA-256 (64 Karakter)
              </label>
              <input
                id="verify-hash-input"
                type="text"
                value={manualHash}
                onChange={(event) => {
                  setManualHash(event.target.value);
                  setResult(null);
                }}
                placeholder="Contoh: 9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08"
                className="mt-1.5 min-h-[44px] w-full rounded-[var(--radius-sm)] border border-[var(--vault-border)] bg-[var(--vault-surface)] px-3.5 font-mono text-xs text-[var(--vault-ink)] placeholder:text-[var(--vault-muted)]"
              />
            </div>

            <div className="mt-5 flex justify-end">
              <Button
                type="submit"
                variant="vault-primary"
                disabled={(!selectedFile && !manualHash.trim()) || isChecking}
              >
                <FingerprintIcon
                  className="h-4 w-4"
                  strokeWidth={ICON_STROKE_WIDTH}
                />
                {isChecking ? "Memeriksa Integritas..." : "Periksa Integritas"}
              </Button>
            </div>
          </form>

          {result && (
            <section
              aria-live="polite"
              className={`rounded-[var(--radius-md)] border p-6 ${
                result.status === "verified"
                  ? "border-[#BBF7D0] bg-[var(--vault-verified-soft)]"
                  : "border-[#FECACA] bg-[var(--vault-danger-soft)]"
              }`}
            >
              <div className="flex items-start gap-3">
                {result.status === "verified" ? (
                  <VerifiedIcon
                    className="mt-0.5 h-6 w-6 shrink-0 text-[var(--vault-verified)]"
                    strokeWidth={ICON_STROKE_WIDTH}
                  />
                ) : (
                  <TamperedIcon
                    className="mt-0.5 h-6 w-6 shrink-0 text-[var(--vault-danger)]"
                    strokeWidth={ICON_STROKE_WIDTH}
                  />
                )}

                <div className="min-w-0 flex-1">
                  <h2
                    className={`text-base font-semibold ${
                      result.status === "verified"
                        ? "text-[var(--vault-verified)]"
                        : "text-[var(--vault-danger)]"
                    }`}
                  >
                    {result.status === "verified"
                      ? "TERVERIFIKASI — File Identik & Utuh"
                      : "TIDAK COCOK — File Telah Diubah atau Tidak Tercatat"}
                  </h2>

                  {result.matchedEvidence ? (
                    <div className="mt-3 space-y-1.5 text-xs text-[var(--vault-ink)]">
                      <p>
                        Kode Bukti:{" "}
                        <strong className="font-mono">
                          {result.matchedEvidence.evidenceCode}
                        </strong>
                      </p>
                      <p>
                        Nama Asli Tercatat:{" "}
                        <strong>{result.matchedEvidence.originalFilename}</strong>
                      </p>
                      <p>
                        Disegel pada:{" "}
                        <strong className="font-mono">
                          {formatUtcTimestamp(result.matchedEvidence.sealedAtUtc)}
                        </strong>
                      </p>
                    </div>
                  ) : (
                    <p className="mt-2 text-xs leading-relaxed text-[var(--vault-danger)]">
                      Sidik jari SHA-256 yang dihitung tidak cocok dengan arsip
                      bukti mana pun. Pastikan Anda memeriksa file asli yang
                      belum dikompresi ulang atau diedit.
                    </p>
                  )}

                  <div className="mt-4 rounded-[var(--radius-sm)] border border-black/10 bg-white/80 p-3">
                    <p className="text-[11px] font-medium text-[var(--vault-muted)]">
                      SHA-256 Hasil Perhitungan
                      {result.checkedFilename ? ` (${result.checkedFilename})` : ""}:
                    </p>
                    <p className="mt-1 break-all font-mono text-xs text-[var(--vault-ink)]">
                      {result.computedHash}
                    </p>
                  </div>
                </div>
              </div>
            </section>
          )}
        </div>
      </main>
    </div>
  );
}
