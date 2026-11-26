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
    "bg-[var(--stealth-accent)] text-[#FAF6EE] hover:bg-[var(--stealth-accent-hover)] border border-transparent",
  "stealth-outline":
    "bg-transparent text-[var(--stealth-ink)] border border-[var(--stealth-border)] hover:border-[var(--stealth-ink)]",
  "vault-primary":
    "bg-[var(--ink)] text-[var(--paper)] hover:bg-[#222D42] border border-[var(--ink)]",
  "vault-outline":
    "bg-transparent text-[var(--ink)] border border-[var(--hairline-strong)] hover:border-[var(--ink-blue)] hover:text-[var(--ink-blue)]",
  "vault-danger":
    "bg-[var(--danger-crimson)] text-[#FAF6EE] hover:bg-[var(--danger-crimson-dark)] border border-[var(--danger-crimson)]",
  ghost:
    "bg-transparent text-[var(--ink-secondary)] hover:text-[var(--ink-blue)] border border-transparent",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "px-3 py-1.5 text-[11px] min-h-[36px]",
  md: "px-4 py-2 text-[11px] min-h-[44px]",
  lg: "px-6 py-3 text-[12px] min-h-[48px]",
};

export function Button({
  variant = "vault-primary",
  size = "md",
  className = "",
  type = "button",
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 rounded-none font-mono uppercase tracking-[0.09em] font-bold transition-colors duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
