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
import { apiRequest, registerTokenProvider, type ApiError } from "@/lib/api-client";
import { DEMO_VAULT_PASSPHRASE, DEMO_VAULT_PIN } from "@/lib/mock-data";
import type { UserRole, VaultSession } from "@/types/vault";

interface AuthResult {
  ok: boolean;
  error?: string;
  role?: UserRole;
  recoveryKey?: string;
}

interface BackendTokenResponse {
  access_token: string;
  token_type: string;
  alias: string;
  role: UserRole;
  partner_org_id: string | null;
  partner_org_name: string | null;
  recovery_key: string | null;
}

interface VaultAuthContextValue {
  session: VaultSession;
  unlockWithCredentials: (alias: string, pin: string) => Promise<AuthResult>;
  registerVault: (
    accessCode: string,
    alias: string,
    pin: string,
  ) => Promise<AuthResult>;
  staffLogin: (email: string, password: string) => Promise<AuthResult>;
  wipeSession: () => void;
}

const INITIAL_SESSION: VaultSession = {
  isAuthenticated: false,
  alias: null,
  role: null,
  partnerOrgId: null,
  partnerOrgName: null,
  accessToken: null,
  isBackendLive: false,
  unlockedAt: null,
};

const VALID_FALLBACK_CODES = new Set([
  "SAPA129",
  "LBHAPIK",
  "SAFENET",
  "UPTDPPA",
  "SEVENTX2026",
]);

const VaultAuthContext = createContext<VaultAuthContextValue | null>(null);

interface LocalAccount {
  alias: string;
  pin: string;
}

function isApiError(err: unknown): err is ApiError {
  return (
    typeof err === "object" &&
    err !== null &&
    "status" in err &&
    "message" in err
  );
}

export function VaultAuthProvider({ children }: { children: ReactNode }) {
  // ZERO-TRACE: Seluruh sesi dan token hanya disimpan di in-memory React state.
  const [session, setSession] = useState<VaultSession>(INITIAL_SESSION);
  const [localAccounts, setLocalAccounts] = useState<LocalAccount[]>([
    { alias: "melati-aman", pin: DEMO_VAULT_PIN },
    { alias: "senja-teduh", pin: "441820" },
  ]);
  const tokenRef = useRef<string | null>(null);

  useEffect(() => {
    tokenRef.current = session.accessToken;
    registerTokenProvider(() => tokenRef.current);
  }, [session.accessToken]);

  const unlockWithCredentials = useCallback(
    async (rawAlias: string, rawPin: string): Promise<AuthResult> => {
      const cleanAlias = rawAlias.trim();
      const cleanPin = rawPin.trim();

      try {
        const data = await apiRequest<BackendTokenResponse>("/auth/unlock", {
          method: "POST",
          body: JSON.stringify({ alias: cleanAlias, pin: cleanPin }),
        });
        setSession({
          isAuthenticated: true,
          alias: data.alias,
          role: data.role,
          partnerOrgId: data.partner_org_id,
          partnerOrgName: data.partner_org_name,
          accessToken: data.access_token,
          isBackendLive: true,
          unlockedAt: Date.now(),
        });
        return { ok: true, role: data.role };
      } catch (err) {
        if (isApiError(err)) {
          return { ok: false, error: err.message };
        }
        // Fallback offline jika backend lokal belum dinyalakan
        const matched = localAccounts.find(
          (acc) =>
            acc.alias.toLowerCase() === cleanAlias.toLowerCase() &&
            (acc.pin === cleanPin ||
              cleanPin.toLowerCase() === DEMO_VAULT_PASSPHRASE),
        );
        if (!matched) {
          return {
            ok: false,
            error: "Alias atau PIN brankas tidak sesuai.",
          };
        }
        setSession({
          isAuthenticated: true,
          alias: matched.alias,
          role: "SURVIVOR",
          partnerOrgId: null,
          partnerOrgName: null,
          accessToken: `mem_jwt_${Date.now().toString(36)}`,
          isBackendLive: false,
          unlockedAt: Date.now(),
        });
        return { ok: true, role: "SURVIVOR" };
      }
    },
    [localAccounts],
  );

  const registerVault = useCallback(
    async (
      rawAccessCode: string,
      rawAlias: string,
      rawPin: string,
    ): Promise<AuthResult> => {
      const cleanCode = rawAccessCode.trim().toUpperCase();
      const cleanAlias = rawAlias.trim();
      const cleanPin = rawPin.trim();

      try {
        const data = await apiRequest<BackendTokenResponse>("/auth/register", {
          method: "POST",
          body: JSON.stringify({
            access_code: cleanCode,
            alias: cleanAlias,
            pin: cleanPin,
          }),
        });
        setSession({
          isAuthenticated: true,
          alias: data.alias,
          role: data.role,
          partnerOrgId: null,
          partnerOrgName: null,
          accessToken: data.access_token,
          isBackendLive: true,
          unlockedAt: Date.now(),
        });
        return {
          ok: true,
          role: data.role,
          recoveryKey: data.recovery_key ?? undefined,
        };
      } catch (err) {
        if (isApiError(err)) {
          return { ok: false, error: err.message };
        }
        if (!VALID_FALLBACK_CODES.has(cleanCode)) {
          return {
            ok: false,
            error: "Kode rujukan mitra tidak valid atau sudah dinonaktifkan.",
          };
        }
        const recoveryKey = `SMR-${Math.random().toString(36).slice(2, 6).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
        setLocalAccounts((prev) => [...prev, { alias: cleanAlias, pin: cleanPin }]);
        setSession({
          isAuthenticated: true,
          alias: cleanAlias,
          role: "SURVIVOR",
          partnerOrgId: null,
          partnerOrgName: null,
          accessToken: `mem_jwt_${Date.now().toString(36)}`,
          isBackendLive: false,
          unlockedAt: Date.now(),
        });
        return { ok: true, role: "SURVIVOR", recoveryKey };
      }
    },
    [],
  );

  const staffLogin = useCallback(
    async (rawEmail: string, rawPassword: string): Promise<AuthResult> => {
      const cleanEmail = rawEmail.trim().toLowerCase();
      const cleanPassword = rawPassword.trim();

      try {
        const data = await apiRequest<BackendTokenResponse>(
          "/auth/staff-login",
          {
            method: "POST",
            body: JSON.stringify({ email: cleanEmail, password: cleanPassword }),
          },
        );
        setSession({
          isAuthenticated: true,
          alias: data.alias,
          role: data.role,
          partnerOrgId: data.partner_org_id,
          partnerOrgName: data.partner_org_name,
          accessToken: data.access_token,
          isBackendLive: true,
          unlockedAt: Date.now(),
        });
        return { ok: true, role: data.role };
      } catch (err) {
        if (isApiError(err)) {
          return { ok: false, error: err.message };
        }
        // Fallback offline untuk pratinjau UI bila backend belum aktif
        if (
          cleanEmail === "advokat@lbhapik.org" &&
          cleanPassword === "MitraAman2026!"
        ) {
          setSession({
            isAuthenticated: true,
            alias: "Advokat Rina Kartika — LBH APIK",
            role: "CASE_WORKER",
            partnerOrgId: "sup-4",
            partnerOrgName: "LBH APIK Jakarta",
            accessToken: `mem_jwt_mitra_${Date.now().toString(36)}`,
            isBackendLive: false,
            unlockedAt: Date.now(),
          });
          return { ok: true, role: "CASE_WORKER" };
        }
        if (
          cleanEmail === "pendamping@safenet.or.id" &&
          cleanPassword === "MitraAman2026!"
        ) {
          setSession({
            isAuthenticated: true,
            alias: "Dimas Pratama — SAFEnet",
            role: "CASE_WORKER",
            partnerOrgId: "sup-3",
            partnerOrgName: "SAFEnet (Aduan KBGO)",
            accessToken: `mem_jwt_safenet_${Date.now().toString(36)}`,
            isBackendLive: false,
            unlockedAt: Date.now(),
          });
          return { ok: true, role: "CASE_WORKER" };
        }
        if (
          cleanEmail === "konselor@uptdppa.jatengprov.go.id" &&
          cleanPassword === "MitraAman2026!"
        ) {
          setSession({
            isAuthenticated: true,
            alias: "Siti Rahmawati — UPTD PPA Jateng",
            role: "CASE_WORKER",
            partnerOrgId: "sup-5",
            partnerOrgName: "UPTD PPA Jawa Tengah",
            accessToken: `mem_jwt_uptd_${Date.now().toString(36)}`,
            isBackendLive: false,
            unlockedAt: Date.now(),
          });
          return { ok: true, role: "CASE_WORKER" };
        }
        if (
          (cleanEmail === "admin@silentra.id" ||
            cleanEmail === "admin@samarsafe.id") &&
          cleanPassword === "AdminAman2026!"
        ) {
          setSession({
            isAuthenticated: true,
            alias: "Supervisor SILENTRA",
            role: "SYSTEM_ADMIN",
            partnerOrgId: null,
            partnerOrgName: null,
            accessToken: `mem_jwt_admin_${Date.now().toString(36)}`,
            isBackendLive: false,
            unlockedAt: Date.now(),
          });
          return { ok: true, role: "SYSTEM_ADMIN" };
        }
        return {
          ok: false,
          error: "Email atau kata sandi staf tidak sesuai.",
        };
      }
    },
    [],
  );

  const wipeSession = useCallback(() => {
    tokenRef.current = null;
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
      unlockWithCredentials,
      registerVault,
      staffLogin,
      wipeSession,
    }),
    [session, unlockWithCredentials, registerVault, staffLogin, wipeSession],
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
