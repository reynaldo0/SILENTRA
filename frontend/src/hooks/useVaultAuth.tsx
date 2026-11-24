"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { registerTokenProvider } from "@/lib/api-client";
import { DEMO_VAULT_PASSPHRASE, DEMO_VAULT_PIN } from "@/lib/mock-data";
import type { VaultSession } from "@/types/vault";

interface VaultAuthContextValue {
  session: VaultSession;
  unlockWithPin: (pin: string) => { ok: boolean; error?: string };
  registerVault: (alias: string, pin: string) => { ok: boolean; error?: string };
  wipeSession: () => void;
}

const INITIAL_SESSION: VaultSession = {
  isAuthenticated: false,
  alias: null,
  accessToken: null,
  unlockedAt: null,
};

const VaultAuthContext = createContext<VaultAuthContextValue | null>(null);

interface RegisteredAccount {
  alias: string;
  pin: string;
}

export function VaultAuthProvider({ children }: { children: ReactNode }) {
  // ZERO-TRACE: Seluruh sesi dan token hanya disimpan di in-memory React state.
  // Dilarang keras menyimpan token/data brankas di localStorage atau persistent cookie.
  const [session, setSession] = useState<VaultSession>(INITIAL_SESSION);
  const [registeredAccount, setRegisteredAccount] =
    useState<RegisteredAccount | null>(null);
  const tokenRef = useRef<string | null>(null);

  useEffect(() => {
    tokenRef.current = session.accessToken;
    registerTokenProvider(() => tokenRef.current);
  }, [session.accessToken]);

  const unlockWithPin = useCallback(
    (rawPin: string): { ok: boolean; error?: string } => {
      const normalized = rawPin.trim();

      const matchesDemo =
        normalized === DEMO_VAULT_PIN ||
        normalized.toLowerCase() === DEMO_VAULT_PASSPHRASE;
      const matchesRegistered =
        registeredAccount !== null && normalized === registeredAccount.pin;

      if (!matchesDemo && !matchesRegistered) {
        return {
          ok: false,
          error: "PIN atau frasa sandi tidak sesuai. Coba periksa kembali.",
        };
      }

      setSession({
        isAuthenticated: true,
        alias: matchesRegistered && registeredAccount
          ? registeredAccount.alias
          : "Pengguna Anonim",
        accessToken: `mem_jwt_${Date.now().toString(36)}`,
        unlockedAt: Date.now(),
      });

      return { ok: true };
    },
    [registeredAccount],
  );

  const registerVault = useCallback(
    (alias: string, pin: string): { ok: boolean; error?: string } => {
      const cleanAlias = alias.trim();
      const cleanPin = pin.trim();

      if (cleanAlias.length < 3) {
        return { ok: false, error: "Alias minimal 3 karakter." };
      }

      if (cleanPin.length < 6) {
        return { ok: false, error: "PIN atau frasa sandi minimal 6 karakter." };
      }

      setRegisteredAccount({ alias: cleanAlias, pin: cleanPin });
      setSession({
        isAuthenticated: true,
        alias: cleanAlias,
        accessToken: `mem_jwt_${Date.now().toString(36)}`,
        unlockedAt: Date.now(),
      });

      return { ok: true };
    },
    [],
  );

  const wipeSession = useCallback(() => {
    setSession(INITIAL_SESSION);
    if (typeof window !== "undefined") {
      try {
        window.sessionStorage.clear();
      } catch {
        // Abaikan jika browser memblokir sessionStorage
      }
    }
  }, []);

  const value = useMemo<VaultAuthContextValue>(
    () => ({
      session,
      unlockWithPin,
      registerVault,
      wipeSession,
    }),
    [session, unlockWithPin, registerVault, wipeSession],
  );

  return (
    <VaultAuthContext.Provider value={value}>
      {children}
    </VaultAuthContext.Provider>
  );
}

export function useVaultAuth(): VaultAuthContextValue {
  const ctx = useContext(VaultAuthContext);
  if (!ctx) {
    throw new Error("useVaultAuth must be used within VaultAuthProvider");
  }
  return ctx;
}
