"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useStealthMode } from "@/hooks/useStealthMode";
import { useVaultAuth } from "@/hooks/useVaultAuth";

const AUTO_LOCK_MS = 10 * 60 * 1000; // 10 menit sesuai FR-03.3

export function useAutoLock(enabled = true) {
  const router = useRouter();
  const { wipeSession } = useVaultAuth();
  const { activateCamouflage } = useStealthMode();
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!enabled) return;

    const resetTimer = () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
      timerRef.current = setTimeout(() => {
        wipeSession();
        activateCamouflage();
        router.replace("/");
      }, AUTO_LOCK_MS);
    };

    const events: ReadonlyArray<keyof WindowEventMap> = [
      "mousemove",
      "keydown",
      "click",
      "scroll",
      "touchstart",
    ];

    events.forEach((eventName) =>
      window.addEventListener(eventName, resetTimer, { passive: true }),
    );
    resetTimer();

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
      events.forEach((eventName) =>
        window.removeEventListener(eventName, resetTimer),
      );
    };
  }, [enabled, wipeSession, activateCamouflage, router]);
}
