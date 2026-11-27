"use client";

import { useCallback, useEffect, useRef } from "react";
import { useStealthMode } from "@/hooks/useStealthMode";
import { useVaultAuth } from "@/hooks/useVaultAuth";

const DOUBLE_ESC_WINDOW_MS = 600;
const SAFE_REDIRECT_URL = "https://www.google.com";

function clearAllAccessibleBrowserTraces(): void {
  if (typeof window === "undefined") return;

  // 1. Bersihkan sessionStorage & localStorage (data bukti di brankas server tetap aman)
  try {
    window.sessionStorage.clear();
  } catch {
    // Abaikan bila browser membatasi akses storage
  }
  try {
    window.localStorage.clear();
  } catch {
    // Abaikan bila browser membatasi akses storage
  }

  // 2. Hapus seluruh cookie yang dapat diakses dokumen
  try {
    if (document.cookie) {
      const cookies = document.cookie.split(";");
      for (const raw of cookies) {
        const name = raw.split("=")[0]?.trim();
        if (name) {
          document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/`;
        }
      }
    }
  } catch {
    // Abaikan
  }

  // 3. Hapus Cache Storage & IndexedDB lokal (non-blocking)
  try {
    if ("caches" in window) {
      void window.caches
        .keys()
        .then((keys) => Promise.all(keys.map((k) => window.caches.delete(k))));
    }
  } catch {
    // Abaikan
  }
  try {
    if ("indexedDB" in window && typeof window.indexedDB.databases === "function") {
      void window.indexedDB.databases().then((dbs) => {
        dbs.forEach((db) => {
          if (db.name) {
            window.indexedDB.deleteDatabase(db.name);
          }
        });
      });
    }
  } catch {
    // Abaikan
  }

  // 4. Timpa judul tab & path histori aktif sebelum redirect keluar
  try {
    document.title = "Google";
    window.history.replaceState(null, "", "/");
  } catch {
    // Abaikan
  }
}

export function useQuickExit() {
  const { wipeSession } = useVaultAuth();
  const { deactivateCamouflage } = useStealthMode();
  const lastEscTimestampRef = useRef<number>(0);

  const triggerQuickExit = useCallback(() => {
    // 1. Hapus token & state sesi dari memori (berkas di brankas tetap tersimpan aman)
    wipeSession();
    deactivateCamouflage();

    // 2. Bersihkan seluruh jejak penyimpanan, cache, cookie, dan timpa entri histori tab aktif
    clearAllAccessibleBrowserTraces();

    // 3. Ganti halaman aktif ke Google agar tombol Back Chrome tidak bisa kembali ke SamarSafe
    if (typeof window !== "undefined") {
      window.location.replace(SAFE_REDIRECT_URL);
    }
  }, [wipeSession, deactivateCamouflage]);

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
