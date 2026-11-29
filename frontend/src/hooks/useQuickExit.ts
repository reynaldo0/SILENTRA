"use client";

import { useCallback, useEffect, useRef } from "react";
import { useStealthMode } from "@/hooks/useStealthMode";
import { useVaultAuth } from "@/hooks/useVaultAuth";

const DOUBLE_ESC_WINDOW_MS = 600;
const SAFE_REDIRECT_URL = "https://www.google.com";

function paintInstantWhiteCurtain(): void {
  if (typeof document === "undefined") return;
  try {
    document.title = "Google";

    // Hapus favicon SILENTRA agar thumbnail tab / Recent Apps HP tidak menyimpan logo
    const icons = document.querySelectorAll<HTMLLinkElement>(
      'link[rel*="icon"]',
    );
    icons.forEach((icon) => {
      icon.href = "data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=";
    });

    // Tutup layar seketika dengan kanvas putih penuh sebelum redirect selesai
    const curtain = document.createElement("div");
    curtain.setAttribute("aria-hidden", "true");
    curtain.style.cssText =
      "position:fixed;inset:0;z-index:2147483647;background:#ffffff;";
    document.body.innerHTML = "";
    document.body.appendChild(curtain);
  } catch {
    // Abaikan jika DOM sudah dibersihkan
  }
}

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
          document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT;`;
        }
      }
    }
  } catch {
    // Abaikan
  }

  // 3. Hapus Cache Storage, IndexedDB lokal, dan Service Worker (non-blocking)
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
    if (
      "indexedDB" in window &&
      typeof window.indexedDB.databases === "function"
    ) {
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
  try {
    if ("serviceWorker" in navigator) {
      void navigator.serviceWorker
        .getRegistrations()
        .then((regs) => Promise.all(regs.map((r) => r.unregister())));
    }
  } catch {
    // Abaikan
  }

  // 4. Timpa entri histori tab aktif agar path SILENTRA hilang sebelum redirect keluar
  try {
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

    // 2. Kosongkan tampilan & favicon seketika agar screenshot Recent Apps HP bersih
    paintInstantWhiteCurtain();

    // 3. Bersihkan seluruh jejak penyimpanan, cache, cookie, dan timpa entri histori tab aktif
    clearAllAccessibleBrowserTraces();

    // 4. Ganti entri tunggal tab aktif langsung ke Google agar tombol Back HP tidak bisa kembali ke SILENTRA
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
