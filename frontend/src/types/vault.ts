export type RecipeCategory =
  | "Sayur"
  | "Lauk Harian"
  | "Sambal"
  | "Cepat <20 Menit";

export interface Recipe {
  slug: string;
  title: string;
  category: RecipeCategory;
  region: string;
  cookTimeMinutes: number;
  servings: number;
  difficulty: "Mudah" | "Sedang";
  summary: string;
  imageUrl: string;
  imageAlt: string;
  ingredients: string[];
  seasonings: string[];
  steps: string[];
  kitchenTip: string;
}

export type UserRole = "SURVIVOR" | "CASE_WORKER" | "SYSTEM_ADMIN";

export type EvidenceCategory =
  | "Ancaman"
  | "KBGO"
  | "Fisik"
  | "Verbal"
  | "Finansial";

export interface EvidenceItem {
  id: string;
  evidenceCode: string;
  originalFilename: string;
  mimeType: string;
  fileSizeBytes: number;
  sha256Hash: string;
  category: EvidenceCategory;
  description: string;
  sealedAtUtc: string;
  previewUrl?: string;
}

export interface ChronologyEntry {
  id: string;
  incidentDate: string;
  locationText: string;
  perpetratorLabel?: string;
  category: EvidenceCategory;
  title: string;
  narrative: string;
  linkedEvidenceId?: string;
  createdAt: string;
}

export type SupportServiceType =
  | "Darurat"
  | "Bantuan Hukum"
  | "KBGO"
  | "Psikologis"
  | "Rumah Aman";

export interface SupportOrganization {
  id: string;
  organizationName: string;
  serviceType: SupportServiceType;
  province: string;
  city: string;
  contactPhone: string;
  contactUrl: string;
  operatingHours: string;
  isVerified: boolean;
  description: string;
}

export type CaseStatus =
  | "SUBMITTED"
  | "IN_REVIEW"
  | "COUNSELING"
  | "LEGAL_ACTION"
  | "CLOSED"
  | "REVOKED_BY_USER";

export interface FollowupNote {
  id: string;
  handoffId: string;
  senderRole: "SURVIVOR" | "CASE_WORKER";
  senderLabel: string;
  message: string;
  createdAt: string;
}

export interface CaseHandoff {
  id: string;
  caseCode: string;
  partnerOrgId: string;
  partnerOrgName: string;
  survivorAlias: string;
  status: CaseStatus;
  sharedEvidenceIds: string[];
  includeChronology: boolean;
  survivorNote: string;
  createdAt: string;
  updatedAt: string;
  notes: FollowupNote[];
}

export interface MitraCaseDetail extends CaseHandoff {
  sharedEvidences: EvidenceItem[];
  chronologyEntries: ChronologyEntry[];
}

export interface AccessCodeItem {
  id: string;
  code: string;
  partnerOrgId: string | null;
  issuedBy: string;
  isActive: boolean;
  usedCount: number;
  createdAt: string;
}

export interface AdminAnalytics {
  totalVerifiedPartners: number;
  totalActiveAccessCodes: number;
  totalHandoffs: number;
  handoffsByStatus: Record<string, number>;
  activeCasesByPartner: Record<string, number>;
}

export interface VaultSession {
  isAuthenticated: boolean;
  alias: string | null;
  role: UserRole | null;
  partnerOrgId: string | null;
  partnerOrgName: string | null;
  accessToken: string | null;
  isBackendLive: boolean;
  unlockedAt: number | null;
}
