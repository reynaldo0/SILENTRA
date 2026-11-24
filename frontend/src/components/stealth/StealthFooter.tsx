"use client";

import { useRef } from "react";
import { AppIcons, ICON_STROKE_WIDTH } from "@/lib/icon-map";

interface StealthFooterProps {
  onSecretTrigger?: () => void;
}

const TRIPLE_CLICK_WINDOW_MS = 1200;

export function StealthFooter({ onSecretTrigger }: StealthFooterProps) {
  const BrandIcon = AppIcons.stealthBrand;
  const clickTimestampsRef = useRef<number[]>([]);

  const handleIconClick = () => {
    if (!onSecretTrigger) return;

    const now = Date.now();
    const recent = clickTimestampsRef.current.filter(
      (timestamp) => now - timestamp <= TRIPLE_CLICK_WINDOW_MS,
    );
    recent.push(now);
    clickTimestampsRef.current = recent;

    if (recent.length >= 3) {
      clickTimestampsRef.current = [];
      onSecretTrigger();
    }
  };

  return (
    <footer className="mt-20 border-t border-[var(--stealth-border)] bg-[var(--stealth-surface)]">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleIconClick}
              aria-label="DapurHarian"
              className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--stealth-tag-bg)] text-[var(--stealth-accent)] cursor-default"
            >
              <BrandIcon className="h-4 w-4" strokeWidth={ICON_STROKE_WIDTH} />
            </button>
            <div>
              <p className="font-serif text-base font-semibold text-[var(--stealth-ink)]">
                DapurHarian
              </p>
              <p className="text-xs text-[var(--stealth-muted)]">
                Catatan resep masakan rumahan Nusantara yang praktis dan hemat waktu.
              </p>
            </div>
          </div>

          <p className="text-xs text-[var(--stealth-muted)]">
            &copy; {new Date().getFullYear()} DapurHarian. Seluruh resep disusun untuk dapur sehari-hari.
          </p>
        </div>
      </div>
    </footer>
  );
}
