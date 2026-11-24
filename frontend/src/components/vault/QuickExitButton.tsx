"use client";

import { Button } from "@/components/ui/Button";
import { useQuickExit } from "@/hooks/useQuickExit";
import { AppIcons, ICON_STROKE_WIDTH } from "@/lib/icon-map";

interface QuickExitButtonProps {
  compact?: boolean;
}

export function QuickExitButton({ compact = false }: QuickExitButtonProps) {
  const { triggerQuickExit } = useQuickExit();
  const ExitIcon = AppIcons.quickExit;

  return (
    <Button
      variant="vault-danger"
      size="md"
      onClick={triggerQuickExit}
      aria-label="Keluar cepat ke Google dan hapus sesi (ESC 2 kali)"
      className="min-h-[44px] min-w-[44px] shrink-0"
    >
      <ExitIcon className="h-4 w-4 shrink-0" strokeWidth={ICON_STROKE_WIDTH} />
      <span className={compact ? "hidden sm:inline" : ""}>Keluar Cepat</span>
      <kbd className="hidden rounded bg-white/15 px-1.5 py-0.5 font-mono text-[11px] font-medium md:inline">
        ESC 2x
      </kbd>
    </Button>
  );
}
