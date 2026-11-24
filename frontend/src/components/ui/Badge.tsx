import type { ReactNode } from "react";

type BadgeTone =
  | "stealth"
  | "vault-primary"
  | "vault-verified"
  | "vault-warning"
  | "vault-danger"
  | "neutral";

interface BadgeProps {
  tone?: BadgeTone;
  children: ReactNode;
  className?: string;
}

const TONE_CLASSES: Record<BadgeTone, string> = {
  stealth:
    "bg-[var(--stealth-tag-bg)] text-[var(--stealth-ink)] border border-[var(--stealth-border)]",
  "vault-primary":
    "bg-[var(--vault-primary-soft)] text-[var(--vault-primary)] border border-[#CCFBF1]",
  "vault-verified":
    "bg-[var(--vault-verified-soft)] text-[var(--vault-verified)] border border-[#BBF7D0]",
  "vault-warning":
    "bg-[var(--vault-warning-soft)] text-[var(--vault-warning)] border border-[#FDE68A]",
  "vault-danger":
    "bg-[var(--vault-danger-soft)] text-[var(--vault-danger)] border border-[#FECACA]",
  neutral:
    "bg-[var(--vault-bg)] text-[var(--vault-muted)] border border-[var(--vault-border)]",
};

export function Badge({
  tone = "stealth",
  children,
  className = "",
}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${TONE_CLASSES[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
