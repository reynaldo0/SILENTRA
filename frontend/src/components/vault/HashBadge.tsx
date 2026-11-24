"use client";

import { useState } from "react";
import { truncateHash } from "@/lib/crypto-client";
import { AppIcons, ICON_STROKE_WIDTH } from "@/lib/icon-map";

interface HashBadgeProps {
  hash: string;
  showFull?: boolean;
}

export function HashBadge({ hash, showFull = false }: HashBadgeProps) {
  const [copied, setCopied] = useState(false);

  const FingerprintIcon = AppIcons.hashFingerprint;
  const CopyIcon = AppIcons.copy;
  const CopiedIcon = AppIcons.copied;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(hash);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="inline-flex max-w-full items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--vault-border)] bg-[var(--vault-bg)] px-2.5 py-1.5">
      <FingerprintIcon
        className="h-3.5 w-3.5 shrink-0 text-[var(--vault-primary)]"
        strokeWidth={ICON_STROKE_WIDTH}
        aria-hidden="true"
      />
      <span className="truncate font-mono text-xs text-[var(--vault-ink)]">
        SHA-256: {showFull ? hash : truncateHash(hash)}
      </span>
      <button
        type="button"
        onClick={handleCopy}
        aria-label={copied ? "Hash SHA-256 disalin" : "Salin hash SHA-256"}
        className="inline-flex shrink-0 items-center gap-1 rounded px-1.5 py-0.5 text-xs font-medium text-[var(--vault-primary)] hover:bg-[var(--vault-primary-soft)] cursor-pointer"
      >
        {copied ? (
          <>
            <CopiedIcon className="h-3.5 w-3.5" strokeWidth={ICON_STROKE_WIDTH} />
            <span>Disalin</span>
          </>
        ) : (
          <>
            <CopyIcon className="h-3.5 w-3.5" strokeWidth={ICON_STROKE_WIDTH} />
            <span>Salin</span>
          </>
        )}
      </button>
    </div>
  );
}
