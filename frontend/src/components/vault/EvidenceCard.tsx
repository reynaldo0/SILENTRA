"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { HashBadge } from "@/components/vault/HashBadge";
import { formatFileSize, formatUtcTimestamp } from "@/lib/crypto-client";
import { AppIcons, ICON_STROKE_WIDTH } from "@/lib/icon-map";
import type { EvidenceItem } from "@/types/vault";

interface EvidenceCardProps {
  evidence: EvidenceItem;
  onDelete?: (id: string) => void;
}

export function EvidenceCard({ evidence, onDelete }: EvidenceCardProps) {
  // Trauma-Informed UX: Pratinjau WAJIB buram default (blur 16px)
  const [isRevealed, setIsRevealed] = useState(false);

  const RevealIcon = AppIcons.reveal;
  const HideIcon = AppIcons.hide;
  const LockIcon = AppIcons.encrypted;
  const DocIcon = AppIcons.document;
  const DeleteIcon = AppIcons.delete;

  const isImage = evidence.mimeType.startsWith("image/");

  return (
    <article className="rounded-[var(--radius-md)] border border-[var(--vault-border)] bg-[var(--vault-surface)] p-5 shadow-[var(--shadow-subtle)]">
      <div className="flex flex-col gap-4 sm:flex-row">
        {/* Pratinjau Terburam Default */}
        <div className="relative flex h-28 w-full shrink-0 items-center justify-center overflow-hidden rounded-[var(--radius-sm)] border border-[var(--vault-border)] bg-[var(--vault-bg)] sm:w-36">
          {isImage && evidence.previewUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={evidence.previewUrl}
              alt={`Pratinjau ${evidence.originalFilename}`}
              data-revealed={isRevealed ? "true" : "false"}
              className="evidence-blur h-full w-full object-cover"
            />
          ) : (
            <div
              data-revealed={isRevealed ? "true" : "false"}
              className="evidence-blur flex h-full w-full flex-col items-center justify-center gap-1.5 bg-[#E2E8F0]/60 px-3 text-center"
            >
              <DocIcon
                className="h-6 w-6 text-[var(--vault-primary)]"
                strokeWidth={ICON_STROKE_WIDTH}
              />
              <span className="font-mono text-[10px] uppercase text-[var(--vault-muted)]">
                {evidence.mimeType.split("/")[1] ?? "FILE"}
              </span>
            </div>
          )}

          {!isRevealed && (
            <span className="pointer-events-none absolute inset-0 flex items-center justify-center bg-[#0F172A]/10 text-[11px] font-medium text-[var(--vault-ink)]">
              Disamarkan
            </span>
          )}
        </div>

        {/* Metadata & Kontrol */}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs font-semibold text-[var(--vault-primary)]">
                  {evidence.evidenceCode}
                </span>
                <Badge tone="vault-primary">{evidence.category}</Badge>
                <Badge tone="vault-verified">
                  <LockIcon className="h-3 w-3" strokeWidth={ICON_STROKE_WIDTH} />
                  AES-256
                </Badge>
              </div>
              <h3 className="mt-1.5 truncate text-sm font-semibold text-[var(--vault-ink)] sm:text-base">
                {evidence.originalFilename}
              </h3>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setIsRevealed((prev) => !prev)}
                aria-pressed={isRevealed}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--vault-border)] bg-[var(--vault-surface)] px-3 text-xs font-medium text-[var(--vault-ink)] hover:bg-[var(--vault-bg)] cursor-pointer"
              >
                {isRevealed ? (
                  <>
                    <HideIcon className="h-3.5 w-3.5" strokeWidth={ICON_STROKE_WIDTH} />
                    <span>Sembunyikan</span>
                  </>
                ) : (
                  <>
                    <RevealIcon className="h-3.5 w-3.5" strokeWidth={ICON_STROKE_WIDTH} />
                    <span>Tampilkan</span>
                  </>
                )}
              </button>

              {onDelete && (
                <button
                  type="button"
                  onClick={() => onDelete(evidence.id)}
                  aria-label={`Hapus permanen ${evidence.originalFilename}`}
                  className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-[var(--radius-sm)] border border-transparent text-[var(--vault-muted)] hover:border-[#FECACA] hover:bg-[var(--vault-danger-soft)] hover:text-[var(--vault-danger)] cursor-pointer"
                >
                  <DeleteIcon className="h-4 w-4" strokeWidth={ICON_STROKE_WIDTH} />
                </button>
              )}
            </div>
          </div>

          <p className="mt-1.5 text-xs leading-relaxed text-[var(--vault-muted)] sm:text-sm">
            {evidence.description}
          </p>

          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[var(--vault-muted)]">
            <span className="font-mono">
              {formatUtcTimestamp(evidence.sealedAtUtc)}
            </span>
            <span className="font-mono">
              {formatFileSize(evidence.fileSizeBytes)}
            </span>
          </div>

          <div className="mt-3">
            <HashBadge hash={evidence.sha256Hash} />
          </div>
        </div>
      </div>
    </article>
  );
}
