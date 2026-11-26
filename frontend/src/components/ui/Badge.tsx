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
    "bg-transparent text-[var(--stealth-ink)] border border-[var(--stealth-border)]",
  "vault-primary":
    "bg-transparent text-[var(--ink-blue)] border border-[var(--ink-blue)]/40",
  "vault-verified":
    "bg-transparent text-[var(--verified-ink)] border border-[var(--verified-ink)]/40",
  "vault-warning":
    "bg-transparent text-[var(--warning-ink)] border border-[var(--warning-ink)]/40",
  "vault-danger":
    "bg-transparent text-[var(--danger-crimson)] border border-[var(--danger-crimson)]/40",
  neutral:
    "bg-transparent text-[var(--ink-secondary)] border border-[var(--hairline)]",
};

export function Badge({
  tone = "vault-primary",
  children,
  className = "",
}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-none px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.09em] ${TONE_CLASSES[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
