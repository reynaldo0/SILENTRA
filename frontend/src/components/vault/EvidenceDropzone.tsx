"use client";

import { useRef, useState, type DragEvent, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import {
  ALLOWED_EVIDENCE_MIME_TYPES,
  computeFileSha256,
  formatFileSize,
  MAX_EVIDENCE_SIZE_BYTES,
} from "@/lib/crypto-client";
import { AppIcons, ICON_STROKE_WIDTH } from "@/lib/icon-map";
import type { EvidenceCategory } from "@/types/vault";

const EVIDENCE_CATEGORIES: ReadonlyArray<EvidenceCategory> = [
  "KBGO",
  "Ancaman",
  "Verbal",
  "Fisik",
  "Finansial",
];

interface EvidenceDropzoneProps {
  onEvidenceSealed: (payload: {
    file: File;
    originalFilename: string;
    mimeType: string;
    fileSizeBytes: number;
    sha256Hash: string;
    category: EvidenceCategory;
    description: string;
    previewUrl?: string;
  }) => Promise<void> | void;
}

export function EvidenceDropzone({ onEvidenceSealed }: EvidenceDropzoneProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [category, setCategory] = useState<EvidenceCategory>("KBGO");
  const [description, setDescription] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [isSealing, setIsSealing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const UploadIcon = AppIcons.upload;
  const LockIcon = AppIcons.encrypted;
  const DocIcon = AppIcons.document;

  const validateAndSelectFile = (file: File | undefined) => {
    setErrorMessage(null);
    if (!file) return;

    if (file.size > MAX_EVIDENCE_SIZE_BYTES) {
      setErrorMessage("Ukuran file melebihi batas 10 MB.");
      return;
    }

    const isAllowedMime =
      ALLOWED_EVIDENCE_MIME_TYPES.has(file.type) ||
      /\.(jpe?g|png|webp|pdf|mp3|wav|txt)$/i.test(file.name);

    if (!isAllowedMime) {
      setErrorMessage(
        "Format belum didukung. Gunakan JPG, PNG, WEBP, PDF, MP3, WAV, atau TXT.",
      );
      return;
    }

    setSelectedFile(file);
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    validateAndSelectFile(event.dataTransfer.files[0]);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedFile) {
      setErrorMessage("Pilih file bukti terlebih dahulu.");
      return;
    }

    setIsSealing(true);
    setErrorMessage(null);

    try {
      const sha256Hash = await computeFileSha256(selectedFile);
      const previewUrl = selectedFile.type.startsWith("image/")
        ? URL.createObjectURL(selectedFile)
        : undefined;

      await onEvidenceSealed({
        file: selectedFile,
        originalFilename: selectedFile.name,
        mimeType: selectedFile.type || "application/octet-stream",
        fileSizeBytes: selectedFile.size,
        sha256Hash,
        category,
        description:
          description.trim() || "Bukti digital diamankan di ruang brankas.",
        previewUrl,
      });

      setSelectedFile(null);
      setDescription("");
      if (inputRef.current) {
        inputRef.current.value = "";
      }
    } catch {
      setErrorMessage("Gagal memproses sidik jari SHA-256 file. Coba lagi.");
    } finally {
      setIsSealing(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-[var(--radius-md)] border border-[var(--vault-border)] bg-[var(--vault-surface)] p-5 shadow-[var(--shadow-subtle)]"
    >
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold text-[var(--vault-ink)]">
            Amankan Bukti Baru
          </h2>
          <p className="mt-0.5 text-xs text-[var(--vault-muted)]">
            Sidik jari SHA-256 dan cap waktu UTC dihitung otomatis sebelum
            dienkripsi AES-256.
          </p>
        </div>
      </div>

      <div
        onDragOver={(event) => {
          event.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={`mt-4 flex flex-col items-center justify-center rounded-[var(--radius-md)] border border-dashed px-4 py-7 text-center transition-colors ${
          isDragging
            ? "border-[var(--vault-primary)] bg-[var(--vault-primary-soft)]"
            : "border-[var(--vault-border)] bg-[var(--vault-bg)]"
        }`}
      >
        <input
          ref={inputRef}
          id="evidence-file-input"
          type="file"
          accept=".jpg,.jpeg,.png,.webp,.pdf,.mp3,.wav,.txt"
          onChange={(event) => validateAndSelectFile(event.target.files?.[0])}
          className="sr-only"
        />

        {selectedFile ? (
          <div className="flex flex-col items-center gap-2">
            <DocIcon
              className="h-7 w-7 text-[var(--vault-primary)]"
              strokeWidth={ICON_STROKE_WIDTH}
            />
            <p className="text-sm font-medium text-[var(--vault-ink)]">
              {selectedFile.name}
            </p>
            <p className="font-mono text-xs text-[var(--vault-muted)]">
              {formatFileSize(selectedFile.size)}
            </p>
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="mt-1 text-xs font-medium text-[var(--vault-primary)] underline cursor-pointer"
            >
              Ganti file lain
            </button>
          </div>
        ) : (
          <>
            <UploadIcon
              className="h-7 w-7 text-[var(--vault-primary)]"
              strokeWidth={ICON_STROKE_WIDTH}
            />
            <p className="mt-2.5 text-sm font-medium text-[var(--vault-ink)]">
              Tarik file ke sini atau{" "}
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="text-[var(--vault-primary)] underline cursor-pointer"
              >
                pilih dari perangkat
              </button>
            </p>
            <p className="mt-1 text-xs text-[var(--vault-muted)]">
              JPG, PNG, WEBP, PDF, MP3, WAV, TXT • Maksimal 10 MB
            </p>
          </>
        )}
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-12">
        <div className="sm:col-span-4">
          <label
            htmlFor="evidence-category"
            className="block text-xs font-medium text-[var(--vault-ink)]"
          >
            Kategori Bukti
          </label>
          <select
            id="evidence-category"
            value={category}
            onChange={(event) =>
              setCategory(event.target.value as EvidenceCategory)
            }
            className="mt-1.5 min-h-[42px] w-full rounded-[var(--radius-sm)] border border-[var(--vault-border)] bg-[var(--vault-surface)] px-3 text-sm text-[var(--vault-ink)]"
          >
            {EVIDENCE_CATEGORIES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-8">
          <label
            htmlFor="evidence-description"
            className="block text-xs font-medium text-[var(--vault-ink)]"
          >
            Catatan Singkat (Opsional)
          </label>
          <input
            id="evidence-description"
            type="text"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Misal: Tangkapan layar pesan ancaman tanggal 24 Nov"
            className="mt-1.5 min-h-[42px] w-full rounded-[var(--radius-sm)] border border-[var(--vault-border)] bg-[var(--vault-surface)] px-3 text-sm text-[var(--vault-ink)] placeholder:text-[var(--vault-muted)]"
          />
        </div>
      </div>

      {errorMessage && (
        <p
          role="alert"
          className="mt-3 rounded-[var(--radius-sm)] border border-[#FECACA] bg-[var(--vault-danger-soft)] px-3 py-2 text-xs text-[var(--vault-danger)]"
        >
          {errorMessage}
        </p>
      )}

      <div className="mt-4 flex items-center justify-end">
        <Button
          type="submit"
          variant="vault-primary"
          disabled={!selectedFile || isSealing}
        >
          <LockIcon className="h-4 w-4" strokeWidth={ICON_STROKE_WIDTH} />
          {isSealing
            ? "Menghitung SHA-256 & Mengenkripsi..."
            : "Segel & Simpan ke Brankas"}
        </Button>
      </div>
    </form>
  );
}
