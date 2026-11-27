"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

interface StealthModeContextValue {
  isCamouflageActive: boolean;
  activateCamouflage: () => void;
  deactivateCamouflage: () => void;
}

const StealthModeContext = createContext<StealthModeContextValue | null>(null);

const DEFAULT_TITLE =
  "SamarSafe — Brankas Bukti Digital & Pusat Pelaporan Aman";
const CAMOUFLAGE_TITLE =
  "SakuHarian — Catatan Pengeluaran & Anggaran Harian";

export function StealthModeProvider({ children }: { children: ReactNode }) {
  // ZERO-TRACE: Hanya hidup di memori React, tidak ditulis ke localStorage/cookie
  const [isCamouflageActive, setIsCamouflageActive] = useState(false);

  const activateCamouflage = useCallback(() => {
    setIsCamouflageActive(true);
  }, []);

  const deactivateCamouflage = useCallback(() => {
    setIsCamouflageActive(false);
  }, []);

  useEffect(() => {
    if (typeof document === "undefined") return;
    document.title = isCamouflageActive ? CAMOUFLAGE_TITLE : DEFAULT_TITLE;
  }, [isCamouflageActive]);

  const value = useMemo<StealthModeContextValue>(
    () => ({
      isCamouflageActive,
      activateCamouflage,
      deactivateCamouflage,
    }),
    [isCamouflageActive, activateCamouflage, deactivateCamouflage],
  );

  return (
    <StealthModeContext.Provider value={value}>
      {children}
    </StealthModeContext.Provider>
  );
}

export function useStealthMode(): StealthModeContextValue {
  const ctx = useContext(StealthModeContext);
  if (!ctx) {
    throw new Error("useStealthMode must be used within StealthModeProvider");
  }
  return ctx;
}
