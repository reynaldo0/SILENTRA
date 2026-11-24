"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { MOCK_CHRONOLOGY, MOCK_EVIDENCES } from "@/lib/mock-data";
import type {
  ChronologyEntry,
  EvidenceCategory,
  EvidenceItem,
} from "@/types/vault";

interface NewEvidenceInput {
  originalFilename: string;
  mimeType: string;
  fileSizeBytes: number;
  sha256Hash: string;
  category: EvidenceCategory;
  description: string;
  previewUrl?: string;
}

interface NewChronologyInput {
  incidentDate: string;
  locationText: string;
  perpetratorLabel?: string;
  category: EvidenceCategory;
  title: string;
  narrative: string;
  linkedEvidenceId?: string;
}

interface VaultDataContextValue {
  evidences: EvidenceItem[];
  chronology: ChronologyEntry[];
  addEvidence: (input: NewEvidenceInput) => EvidenceItem;
  deleteEvidence: (id: string) => void;
  addChronologyEntry: (input: NewChronologyInput) => ChronologyEntry;
  deleteChronologyEntry: (id: string) => void;
  findEvidenceByHash: (sha256Hash: string) => EvidenceItem | undefined;
}

const VaultDataContext = createContext<VaultDataContextValue | null>(null);

export function VaultDataProvider({ children }: { children: ReactNode }) {
  // ZERO-TRACE: Hanya di memori React state, tidak pernah ditulis ke localStorage.
  const [evidences, setEvidences] = useState<EvidenceItem[]>(MOCK_EVIDENCES);
  const [chronology, setChronology] =
    useState<ChronologyEntry[]>(MOCK_CHRONOLOGY);

  const addEvidence = useCallback((input: NewEvidenceInput): EvidenceItem => {
    const sequence = String(Math.floor(1000 + Math.random() * 8999));
    const year = new Date().getUTCFullYear();
    const created: EvidenceItem = {
      id: `evd-${Date.now().toString(36)}`,
      evidenceCode: `EVD-${year}-${sequence}`,
      originalFilename: input.originalFilename,
      mimeType: input.mimeType,
      fileSizeBytes: input.fileSizeBytes,
      sha256Hash: input.sha256Hash,
      category: input.category,
      description: input.description,
      sealedAtUtc: new Date().toISOString(),
      previewUrl: input.previewUrl,
    };

    setEvidences((prev) => [created, ...prev]);
    return created;
  }, []);

  const deleteEvidence = useCallback((id: string) => {
    setEvidences((prev) => {
      const target = prev.find((item) => item.id === id);
      if (target?.previewUrl?.startsWith("blob:")) {
        URL.revokeObjectURL(target.previewUrl);
      }
      return prev.filter((item) => item.id !== id);
    });
    setChronology((prev) =>
      prev.map((entry) =>
        entry.linkedEvidenceId === id
          ? { ...entry, linkedEvidenceId: undefined }
          : entry,
      ),
    );
  }, []);

  const addChronologyEntry = useCallback(
    (input: NewChronologyInput): ChronologyEntry => {
      const created: ChronologyEntry = {
        id: `chr-${Date.now().toString(36)}`,
        incidentDate: input.incidentDate,
        locationText: input.locationText,
        perpetratorLabel: input.perpetratorLabel,
        category: input.category,
        title: input.title,
        narrative: input.narrative,
        linkedEvidenceId: input.linkedEvidenceId,
        createdAt: new Date().toISOString(),
      };
      setChronology((prev) =>
        [created, ...prev].sort(
          (a, b) =>
            new Date(b.incidentDate).getTime() -
            new Date(a.incidentDate).getTime(),
        ),
      );
      return created;
    },
    [],
  );

  const deleteChronologyEntry = useCallback((id: string) => {
    setChronology((prev) => prev.filter((entry) => entry.id !== id));
  }, []);

  const findEvidenceByHash = useCallback(
    (sha256Hash: string): EvidenceItem | undefined => {
      const normalized = sha256Hash.trim().toLowerCase();
      return evidences.find(
        (item) => item.sha256Hash.toLowerCase() === normalized,
      );
    },
    [evidences],
  );

  const value = useMemo<VaultDataContextValue>(
    () => ({
      evidences,
      chronology,
      addEvidence,
      deleteEvidence,
      addChronologyEntry,
      deleteChronologyEntry,
      findEvidenceByHash,
    }),
    [
      evidences,
      chronology,
      addEvidence,
      deleteEvidence,
      addChronologyEntry,
      deleteChronologyEntry,
      findEvidenceByHash,
    ],
  );

  return (
    <VaultDataContext.Provider value={value}>
      {children}
    </VaultDataContext.Provider>
  );
}

export function useVaultData(): VaultDataContextValue {
  const ctx = useContext(VaultDataContext);
  if (!ctx) {
    throw new Error("useVaultData must be used within VaultDataProvider");
  }
  return ctx;
}
