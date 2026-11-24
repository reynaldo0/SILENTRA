"use client";

import { useCallback, useEffect, useRef } from "react";
import { useVaultAuth } from "@/hooks/useVaultAuth";

const DOUBLE_ESC_WINDOW_MS = 600;
const SAFE_REDIRECT_URL = "https://www.google.com";

export function useQuickExit() {
  const { wipeSession } = useVaultAuth();
  const lastEscTimestampRef = useRef<number>(0);

  const triggerQuickExit = useCallback(() => {
    // 1. Hapus seluruh token & state sensitif dari memori + sessionStorage
    wipeSession();

    // 2. Ganti histori halaman aktif agar tombol Back tidak bisa kembali ke Vault
    if (typeof window !== "undefined") {
      window.location.replace(SAFE_REDIRECT_URL);
    }
  }, [wipeSession]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") {
        return;
      }

      const now = Date.now();
      if (now - lastEscTimestampRef.current <= DOUBLE_ESC_WINDOW_MS) {
        event.preventDefault();
        lastEscTimestampRef.current = 0;
        triggerQuickExit();
        return;
      }

      lastEscTimestampRef.current = now;
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [triggerQuickExit]);

  return { triggerQuickExit };
}
