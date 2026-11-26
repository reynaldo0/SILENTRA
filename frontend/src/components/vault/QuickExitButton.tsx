"use client";

import { useQuickExit } from "@/hooks/useQuickExit";
import { AppIcons, ICON_STROKE_WIDTH } from "@/lib/icon-map";

interface QuickExitButtonProps {
  compact?: boolean;
}

export function QuickExitButton({ compact = false }: QuickExitButtonProps) {
  const { triggerQuickExit } = useQuickExit();
  const ExitIcon = AppIcons.quickExit;

  return (
    <button
      type="button"
      onClick={triggerQuickExit}
      aria-label="Keluar cepat ke Google dan hapus sesi (ESC 2 kali)"
      className="inline-flex min-h-[38px] shrink-0 items-center justify-center gap-2 rounded-none border border-[var(--danger-crimson)] bg-[var(--danger-crimson)] px-3.5 font-mono text-[11px] font-bold uppercase tracking-[0.09em] text-[#FAF6EE] transition-colors hover:bg-[var(--danger-crimson-dark)] cursor-pointer"
    >
      <ExitIcon className="h-3.5 w-3.5 shrink-0" strokeWidth={ICON_STROKE_WIDTH} />
      <span className={compact ? "hidden sm:inline" : ""}>Keluar Cepat</span>
      <kbd className="hidden border border-white/30 px-1 py-0.5 font-mono text-[10px] font-normal md:inline">
        ESC 2X
      </kbd>
    </button>
  );
}
