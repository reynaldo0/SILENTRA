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

export interface VaultSession {
  isAuthenticated: boolean;
  alias: string | null;
  accessToken: string | null;
  unlockedAt: number | null;
}
