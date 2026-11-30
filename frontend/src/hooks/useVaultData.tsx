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
import { useVaultAuth } from "@/hooks/useVaultAuth";
import { apiRequest } from "@/lib/api-client";
import {
  MOCK_CHRONOLOGY,
  MOCK_EVIDENCES,
  MOCK_HANDOFFS,
  MOCK_SUPPORT_DIRECTORY,
} from "@/lib/mock-data";
import type {
  CaseHandoff,
  CaseStatus,
  ChronologyEntry,
  EvidenceCategory,
  EvidenceItem,
  FollowupNote,
  SupportOrganization,
  SupportServiceType,
} from "@/types/vault";

interface BackendEvidenceDto {
  id: string;
  evidence_code: string;
  original_filename: string;
  mime_type: string;
  file_size_bytes: number;
  sha256_hash: string;
  category: string;
  description: string;
  sealed_at_utc: string;
}

interface BackendChronologyDto {
  id: string;
  incident_date: string;
  location_text: string;
  perpetrator_label: string | null;
  category: string;
  title: string;
  narrative: string;
  linked_evidence_id: string | null;
  created_at: string;
}

interface BackendSupportDto {
  id: string;
  organization_name: string;
  service_type: string;
  province: string;
  city: string;
  contact_phone: string;
  contact_url: string;
  operating_hours: string;
  description: string;
  is_verified: boolean;
}

interface BackendFollowupNoteDto {
  id: string;
  handoff_id: string;
  sender_role: "SURVIVOR" | "CASE_WORKER";
  sender_label: string;
  message: string;
  created_at: string;
}

interface BackendHandoffDto {
  id: string;
  case_code: string;
  partner_org_id: string;
  partner_org_name: string;
  survivor_alias: string;
  status: CaseStatus;
  shared_evidence_ids: string[];
  include_chronology: boolean;
  survivor_note: string;
  created_at: string;
  updated_at: string;
  notes: BackendFollowupNoteDto[];
}

function mapEvidence(dto: BackendEvidenceDto, previewUrl?: string): EvidenceItem {
  return {
    id: dto.id,
    evidenceCode: dto.evidence_code,
    originalFilename: dto.original_filename,
    mimeType: dto.mime_type,
    fileSizeBytes: dto.file_size_bytes,
    sha256Hash: dto.sha256_hash,
    category: dto.category as EvidenceCategory,
    description: dto.description,
    sealedAtUtc: dto.sealed_at_utc,
    previewUrl,
  };
}

function mapChronology(dto: BackendChronologyDto): ChronologyEntry {
  return {
    id: dto.id,
    incidentDate: dto.incident_date,
    locationText: dto.location_text,
    perpetratorLabel: dto.perpetrator_label ?? undefined,
    category: dto.category as EvidenceCategory,
    title: dto.title,
    narrative: dto.narrative,
    linkedEvidenceId: dto.linked_evidence_id ?? undefined,
    createdAt: dto.created_at,
  };
}

function mapSupport(dto: BackendSupportDto): SupportOrganization {
  return {
    id: dto.id,
    organizationName: dto.organization_name,
    serviceType: dto.service_type as SupportServiceType,
    province: dto.province,
    city: dto.city,
    contactPhone: dto.contact_phone,
    contactUrl: dto.contact_url,
    operatingHours: dto.operating_hours,
    description: dto.description,
    isVerified: dto.is_verified,
  };
}

function mapHandoff(dto: BackendHandoffDto): CaseHandoff {
  return {
    id: dto.id,
    caseCode: dto.case_code,
    partnerOrgId: dto.partner_org_id,
    partnerOrgName: dto.partner_org_name,
    survivorAlias: dto.survivor_alias,
    status: dto.status,
    sharedEvidenceIds: dto.shared_evidence_ids,
    includeChronology: dto.include_chronology,
    survivorNote: dto.survivor_note,
    createdAt: dto.created_at,
    updatedAt: dto.updated_at,
    notes: dto.notes.map((n) => ({
      id: n.id,
      handoffId: n.handoff_id,
      senderRole: n.sender_role,
      senderLabel: n.sender_label,
      message: n.message,
      createdAt: n.created_at,
    })),
  };
}

interface NewEvidenceInput {
  file?: File;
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

interface NewHandoffInput {
  partnerOrgId: string;
  sharedEvidenceIds: string[];
  includeChronology: boolean;
  survivorNote: string;
}

interface VaultDataContextValue {
  evidences: EvidenceItem[];
  chronology: ChronologyEntry[];
  handoffs: CaseHandoff[];
  supportOrgs: SupportOrganization[];
  addEvidence: (input: NewEvidenceInput) => Promise<EvidenceItem>;
  deleteEvidence: (id: string) => Promise<void>;
  addChronologyEntry: (input: NewChronologyInput) => Promise<ChronologyEntry>;
  deleteChronologyEntry: (id: string) => Promise<void>;
  createHandoff: (input: NewHandoffInput) => Promise<CaseHandoff>;
  sendHandoffNote: (handoffId: string, message: string) => Promise<FollowupNote>;
  revokeHandoff: (handoffId: string) => Promise<void>;
  findEvidenceByHash: (sha256Hash: string) => EvidenceItem | undefined;
}

const VaultDataContext = createContext<VaultDataContextValue | null>(null);

export function VaultDataProvider({ children }: { children: ReactNode }) {
  const { session } = useVaultAuth();
  const [evidences, setEvidences] = useState<EvidenceItem[]>(MOCK_EVIDENCES);
  const [chronology, setChronology] =
    useState<ChronologyEntry[]>(MOCK_CHRONOLOGY);
  const [handoffs, setHandoffs] = useState<CaseHandoff[]>(MOCK_HANDOFFS);
  const [supportOrgs, setSupportOrgs] = useState<SupportOrganization[]>(
    MOCK_SUPPORT_DIRECTORY,
  );

  // Sinkronisasi direktori dukungan publik dari FastAPI bila aktif
  useEffect(() => {
    let active = true;
    apiRequest<BackendSupportDto[]>("/support")
      .then((rows) => {
        if (active && rows.length > 0) {
          setSupportOrgs(rows.map(mapSupport));
        }
      })
      .catch(() => {
        // Fallback ke data direktori lokal
      });
    return () => {
      active = false;
    };
  }, []);

  // Sinkronisasi data brankas dari MySQL FastAPI saat SURVIVOR login live
  useEffect(() => {
    if (!session.isAuthenticated) {
      setEvidences(MOCK_EVIDENCES);
      setChronology(MOCK_CHRONOLOGY);
      setHandoffs(MOCK_HANDOFFS);
      return;
    }

    if (!session.isBackendLive || session.role !== "SURVIVOR") {
      return;
    }

    let active = true;
    // Kosongkan data mock agar akun baru tidak menampilkan data dummy sebelum fetch selesai
    setEvidences([]);
    setChronology([]);
    setHandoffs([]);

    Promise.all([
      apiRequest<BackendEvidenceDto[]>("/evidence"),
      apiRequest<BackendChronologyDto[]>("/chronology"),
      apiRequest<BackendHandoffDto[]>("/vault/handoff"),
    ])
      .then(([evRows, chrRows, handoffRows]) => {
        if (!active) return;
        setEvidences(evRows.map((item) => mapEvidence(item)));
        setChronology(chrRows.map(mapChronology));
        setHandoffs(handoffRows.map(mapHandoff));
      })
      .catch(() => {
        // Pertahankan state kosong jika terjadi gangguan jaringan pada sesi live
      });

    return () => {
      active = false;
    };
  }, [session.isAuthenticated, session.isBackendLive, session.role, session.accessToken]);

  const addEvidence = useCallback(
    async (input: NewEvidenceInput): Promise<EvidenceItem> => {
      if (session.isBackendLive && input.file) {
        const formData = new FormData();
        formData.append("file", input.file);
        formData.append("category", input.category);
        formData.append("description", input.description);

        const dto = await apiRequest<BackendEvidenceDto>("/evidence/upload", {
          method: "POST",
          body: formData,
        });
        const created = mapEvidence(dto, input.previewUrl);
        setEvidences((prev) => [created, ...prev]);
        return created;
      }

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
    },
    [session.isBackendLive],
  );

  const deleteEvidence = useCallback(
    async (id: string): Promise<void> => {
      if (session.isBackendLive) {
        try {
          await fetch(
            `${process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8011/api/v1"}/evidence/${id}`,
            {
              method: "DELETE",
              headers: session.accessToken
                ? { Authorization: `Bearer ${session.accessToken}` }
                : undefined,
            },
          );
        } catch {
          // Lanjutkan pembersihan state lokal
        }
      }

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
    },
    [session.isBackendLive, session.accessToken],
  );

  const addChronologyEntry = useCallback(
    async (input: NewChronologyInput): Promise<ChronologyEntry> => {
      if (session.isBackendLive) {
        const dto = await apiRequest<BackendChronologyDto>("/chronology", {
          method: "POST",
          body: JSON.stringify({
            incident_date: input.incidentDate,
            location_text: input.locationText,
            perpetrator_label: input.perpetratorLabel ?? null,
            category: input.category,
            title: input.title,
            narrative: input.narrative,
            linked_evidence_id: input.linkedEvidenceId ?? null,
          }),
        });
        const created = mapChronology(dto);
        setChronology((prev) =>
          [created, ...prev].sort(
            (a, b) =>
              new Date(b.incidentDate).getTime() -
              new Date(a.incidentDate).getTime(),
          ),
        );
        return created;
      }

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
    [session.isBackendLive],
  );

  const deleteChronologyEntry = useCallback(
    async (id: string): Promise<void> => {
      if (session.isBackendLive) {
        try {
          await fetch(
            `${process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8011/api/v1"}/chronology/${id}`,
            {
              method: "DELETE",
              headers: session.accessToken
                ? { Authorization: `Bearer ${session.accessToken}` }
                : undefined,
            },
          );
        } catch {
          // Lanjutkan pembersihan state lokal
        }
      }
      setChronology((prev) => prev.filter((entry) => entry.id !== id));
    },
    [session.isBackendLive, session.accessToken],
  );

  const createHandoff = useCallback(
    async (input: NewHandoffInput): Promise<CaseHandoff> => {
      if (session.isBackendLive) {
        const dto = await apiRequest<BackendHandoffDto>("/vault/handoff", {
          method: "POST",
          body: JSON.stringify({
            partner_org_id: input.partnerOrgId,
            shared_evidence_ids: input.sharedEvidenceIds,
            include_chronology: input.includeChronology,
            survivor_note: input.survivorNote,
          }),
        });
        const created = mapHandoff(dto);
        setHandoffs((prev) => [created, ...prev]);
        return created;
      }

      const org = supportOrgs.find((o) => o.id === input.partnerOrgId);
      const now = new Date().toISOString();
      const created: CaseHandoff = {
        id: `hnd-${Date.now().toString(36)}`,
        caseCode: `CASE-${new Date().getUTCFullYear()}-${Math.floor(1000 + Math.random() * 8999)}`,
        partnerOrgId: input.partnerOrgId,
        partnerOrgName: org?.organizationName ?? "Lembaga Mitra",
        survivorAlias: session.alias ?? "melati-aman",
        status: "SUBMITTED",
        sharedEvidenceIds: input.sharedEvidenceIds,
        includeChronology: input.includeChronology,
        survivorNote: input.survivorNote,
        createdAt: now,
        updatedAt: now,
        notes: [],
      };
      setHandoffs((prev) => [created, ...prev]);
      return created;
    },
    [session.isBackendLive, session.alias, supportOrgs],
  );

  const sendHandoffNote = useCallback(
    async (handoffId: string, message: string): Promise<FollowupNote> => {
      if (session.isBackendLive) {
        const dto = await apiRequest<BackendFollowupNoteDto>(
          `/vault/handoff/${handoffId}/notes`,
          {
            method: "POST",
            body: JSON.stringify({ message }),
          },
        );
        const note: FollowupNote = {
          id: dto.id,
          handoffId: dto.handoff_id,
          senderRole: dto.sender_role,
          senderLabel: dto.sender_label,
          message: dto.message,
          createdAt: dto.created_at,
        };
        setHandoffs((prev) =>
          prev.map((h) =>
            h.id === handoffId
              ? { ...h, notes: [...h.notes, note], updatedAt: note.createdAt }
              : h,
          ),
        );
        return note;
      }

      const note: FollowupNote = {
        id: `note-${Date.now().toString(36)}`,
        handoffId,
        senderRole: "SURVIVOR",
        senderLabel: session.alias ?? "melati-aman",
        message,
        createdAt: new Date().toISOString(),
      };
      setHandoffs((prev) =>
        prev.map((h) =>
          h.id === handoffId
            ? { ...h, notes: [...h.notes, note], updatedAt: note.createdAt }
            : h,
        ),
      );
      return note;
    },
    [session.isBackendLive, session.alias],
  );

  const revokeHandoff = useCallback(
    async (handoffId: string): Promise<void> => {
      if (session.isBackendLive) {
        const dto = await apiRequest<BackendHandoffDto>(
          `/vault/handoff/${handoffId}/revoke`,
          { method: "POST" },
        );
        const updated = mapHandoff(dto);
        setHandoffs((prev) =>
          prev.map((h) => (h.id === handoffId ? updated : h)),
        );
        return;
      }

      setHandoffs((prev) =>
        prev.map((h) =>
          h.id === handoffId
            ? {
                ...h,
                status: "REVOKED_BY_USER",
                updatedAt: new Date().toISOString(),
              }
            : h,
        ),
      );
    },
    [session.isBackendLive],
  );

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
      handoffs,
      supportOrgs,
      addEvidence,
      deleteEvidence,
      addChronologyEntry,
      deleteChronologyEntry,
      createHandoff,
      sendHandoffNote,
      revokeHandoff,
      findEvidenceByHash,
    }),
    [
      evidences,
      chronology,
      handoffs,
      supportOrgs,
      addEvidence,
      deleteEvidence,
      addChronologyEntry,
      deleteChronologyEntry,
      createHandoff,
      sendHandoffNote,
      revokeHandoff,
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
