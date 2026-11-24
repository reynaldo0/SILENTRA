import type { ButtonHTMLAttributes, ReactNode } from "react";

type ButtonVariant =
  | "stealth-primary"
  | "stealth-outline"
  | "vault-primary"
  | "vault-outline"
  | "vault-danger"
  | "ghost";

type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  children: ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  "stealth-primary":
    "bg-[var(--stealth-accent)] text-white hover:bg-[var(--stealth-accent-hover)] border border-transparent",
  "stealth-outline":
    "bg-[var(--stealth-surface)] text-[var(--stealth-ink)] border border-[var(--stealth-border)] hover:bg-[var(--stealth-tag-bg)]",
  "vault-primary":
    "bg-[var(--vault-primary)] text-white hover:bg-[var(--vault-primary-hover)] border border-transparent",
  "vault-outline":
    "bg-[var(--vault-surface)] text-[var(--vault-ink)] border border-[var(--vault-border)] hover:bg-[var(--vault-bg)]",
  "vault-danger":
    "bg-[var(--vault-danger)] text-white hover:bg-[var(--vault-danger-hover)] border border-transparent",
  ghost:
    "bg-transparent text-[var(--stealth-muted)] hover:bg-[var(--stealth-tag-bg)] hover:text-[var(--stealth-ink)] border border-transparent",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "px-3 py-1.5 text-sm min-h-[36px]",
  md: "px-4 py-2 text-sm min-h-[44px]",
  lg: "px-5 py-2.5 text-base min-h-[48px]",
};

export function Button({
  variant = "stealth-primary",
  size = "md",
  className = "",
  type = "button",
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 rounded-[var(--radius-sm)] font-medium transition-colors duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
