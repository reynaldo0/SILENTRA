"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { HashBadge } from "@/components/vault/HashBadge";
import { useVaultAuth } from "@/hooks/useVaultAuth";
import { apiRequest } from "@/lib/api-client";
import { formatUtcTimestamp } from "@/lib/crypto-client";
import { AppIcons, ICON_STROKE_WIDTH } from "@/lib/icon-map";
import {
  MOCK_ACCESS_CODES,
  MOCK_MITRA_CASE_DETAILS,
  MOCK_SUPPORT_DIRECTORY,
} from "@/lib/mock-data";
import type {
  AccessCodeItem,
  AdminAnalytics,
  CaseHandoff,
  CaseStatus,
  EvidenceCategory,
  MitraCaseDetail,
  SupportOrganization,
  SupportServiceType,
} from "@/types/vault";

interface BackendCaseDto {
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
  notes: Array<{
    id: string;
    handoff_id: string;
    sender_role: "SURVIVOR" | "CASE_WORKER";
    sender_label: string;
    message: string;
    created_at: string;
  }>;
}

interface BackendCaseDetailDto extends BackendCaseDto {
  shared_evidences: Array<{
    id: string;
    evidence_code: string;
    original_filename: string;
    mime_type: string;
    file_size_bytes: number;
    sha256_hash: string;
    category: string;
    description: string;
    sealed_at_utc: string;
  }>;
  chronology_entries: Array<{
    id: string;
    incident_date: string;
    location_text: string;
    perpetrator_label: string | null;
    category: string;
    title: string;
    narrative: string;
    linked_evidence_id: string | null;
    created_at: string;
  }>;
}

interface BackendAnalyticsDto {
  total_verified_partners: number;
  total_active_access_codes: number;
  total_handoffs: number;
  handoffs_by_status: Record<string, number>;
  active_cases_by_partner: Record<string, number>;
}

interface BackendAccessCodeDto {
  id: string;
  code: string;
  partner_org_id: string | null;
  issued_by: string;
  is_active: boolean;
  used_count: number;
  created_at: string;
}

interface BackendPartnerDto {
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

const MITRA_STATUS_OPTIONS: ReadonlyArray<{
  value: "IN_REVIEW" | "COUNSELING" | "LEGAL_ACTION" | "CLOSED";
  label: string;
}> = [
  { value: "IN_REVIEW", label: "Sedang Ditinjau" },
  { value: "COUNSELING", label: "Konseling / Pendampingan" },
  { value: "LEGAL_ACTION", label: "Proses Hukum" },
  { value: "CLOSED", label: "Selesai" },
];

const STATUS_LABELS: Record<CaseStatus, string> = {
  SUBMITTED: "Diajukan",
  IN_REVIEW: "Sedang Ditinjau",
  COUNSELING: "Pendampingan",
  LEGAL_ACTION: "Proses Hukum",
  CLOSED: "Selesai",
  REVOKED_BY_USER: "Akses Dicabut",
};

export default function MitraDashboardPage() {
  const router = useRouter();
  const { session, wipeSession } = useVaultAuth();

  // Case Worker state
  const [cases, setCases] = useState<CaseHandoff[]>([]);
  const [offlineCaseDetails, setOfflineCaseDetails] = useState<
    MitraCaseDetail[]
  >(MOCK_MITRA_CASE_DETAILS);
  const [selectedCase, setSelectedCase] = useState<MitraCaseDetail | null>(
    null,
  );
  const [noteDraft, setNoteDraft] = useState("");
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});

  // Supervisor / Admin state
  const [analytics, setAnalytics] = useState<AdminAnalytics | null>(null);
  const [accessCodes, setAccessCodes] = useState<AccessCodeItem[]>([]);
  const [partners, setPartners] = useState<SupportOrganization[]>([]);
  const [newCode, setNewCode] = useState("");
  const [newIssuer, setNewIssuer] = useState("Supervisor SamarSafe");
  const [notice, setNotice] = useState<string | null>(null);

  const ExitIcon = AppIcons.quickExit;
  const LockIcon = AppIcons.encrypted;
  const AnalyticsIcon = AppIcons.analytics;
  const KeyIcon = AppIcons.key;
  const OrgIcon = AppIcons.organization;
  const SendIcon = AppIcons.send;
  const RevealIcon = AppIcons.reveal;
  const HideIcon = AppIcons.hide;

  const mapCaseDto = (dto: BackendCaseDto): CaseHandoff => ({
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
  });

  const loadMitraData = useCallback(async () => {
    if (!session.isBackendLive) {
      const orgCases = offlineCaseDetails.filter(
        (c) =>
          !session.partnerOrgId || c.partnerOrgId === session.partnerOrgId,
      );
      setCases(orgCases);
      if (orgCases.length > 0 && !selectedCase) {
        setSelectedCase(orgCases[0] ?? null);
      }
      return;
    }
    try {
      const rows = await apiRequest<BackendCaseDto[]>("/mitra/cases");
      setCases(rows.map(mapCaseDto));
    } catch {
      setCases([]);
    }
  }, [session.isBackendLive, session.partnerOrgId, offlineCaseDetails, selectedCase]);

  const loadAdminData = useCallback(async () => {
    if (!session.isBackendLive) {
      const initialPartners =
        partners.length > 0 ? partners : MOCK_SUPPORT_DIRECTORY;
      const initialCodes =
        accessCodes.length > 0 ? accessCodes : MOCK_ACCESS_CODES;
      if (partners.length === 0) setPartners(initialPartners);
      if (accessCodes.length === 0) setAccessCodes(initialCodes);
      setAnalytics({
        totalVerifiedPartners: initialPartners.filter((p) => p.isVerified)
          .length,
        totalActiveAccessCodes: initialCodes.filter((c) => c.isActive).length,
        totalHandoffs: MOCK_MITRA_CASE_DETAILS.length,
        handoffsByStatus: {
          IN_REVIEW: 2,
          COUNSELING: 1,
          LEGAL_ACTION: 1,
        },
        activeCasesByPartner: {
          "LBH APIK Jakarta": 2,
          "SAFEnet (Aduan KBGO)": 1,
          "UPTD PPA Jawa Tengah": 1,
        },
      });
      return;
    }
    try {
      const [ana, codes, orgs] = await Promise.all([
        apiRequest<BackendAnalyticsDto>("/admin/analytics"),
        apiRequest<BackendAccessCodeDto[]>("/admin/access-codes"),
        apiRequest<BackendPartnerDto[]>("/admin/partners"),
      ]);
      setAnalytics({
        totalVerifiedPartners: ana.total_verified_partners,
        totalActiveAccessCodes: ana.total_active_access_codes,
        totalHandoffs: ana.total_handoffs,
        handoffsByStatus: ana.handoffs_by_status,
        activeCasesByPartner: ana.active_cases_by_partner,
      });
      setAccessCodes(
        codes.map((c) => ({
          id: c.id,
          code: c.code,
          partnerOrgId: c.partner_org_id,
          issuedBy: c.issued_by,
          isActive: c.is_active,
          usedCount: c.used_count,
          createdAt: c.created_at,
        })),
      );
      setPartners(
        orgs.map((o) => ({
          id: o.id,
          organizationName: o.organization_name,
          serviceType: o.service_type as SupportServiceType,
          province: o.province,
          city: o.city,
          contactPhone: o.contact_phone,
          contactUrl: o.contact_url,
          operatingHours: o.operating_hours,
          description: o.description,
          isVerified: o.is_verified,
        })),
      );
    } catch {
      // Abaikan bila gagal memuat
    }
  }, [session.isBackendLive, partners, accessCodes]);

  useEffect(() => {
    if (!session.isAuthenticated) return;
    if (session.role === "CASE_WORKER") {
      void loadMitraData();
    } else if (session.role === "SYSTEM_ADMIN") {
      void loadAdminData();
    }
  }, [session.isAuthenticated, session.role, loadMitraData, loadAdminData]);

  const handleOpenCaseDetail = async (caseId: string) => {
    if (!session.isBackendLive) {
      const found =
        offlineCaseDetails.find((item) => item.id === caseId) ?? null;
      setSelectedCase(found);
      return;
    }
    try {
      const dto = await apiRequest<BackendCaseDetailDto>(
        `/mitra/cases/${caseId}`,
      );
      setSelectedCase({
        ...mapCaseDto(dto),
        sharedEvidences: dto.shared_evidences.map((ev) => ({
          id: ev.id,
          evidenceCode: ev.evidence_code,
          originalFilename: ev.original_filename,
          mimeType: ev.mime_type,
          fileSizeBytes: ev.file_size_bytes,
          sha256Hash: ev.sha256_hash,
          category: ev.category as EvidenceCategory,
          description: ev.description,
          sealedAtUtc: ev.sealed_at_utc,
        })),
        chronologyEntries: dto.chronology_entries.map((c) => ({
          id: c.id,
          incidentDate: c.incident_date,
          locationText: c.location_text,
          perpetratorLabel: c.perpetrator_label ?? undefined,
          category: c.category as EvidenceCategory,
          title: c.title,
          narrative: c.narrative,
          linkedEvidenceId: c.linked_evidence_id ?? undefined,
          createdAt: c.created_at,
        })),
      });
    } catch {
      setNotice("Akses kasus ini telah dicabut oleh penyintas.");
      setSelectedCase(null);
      await loadMitraData();
    }
  };

  const handleStatusChange = async (
    caseId: string,
    nextStatus: "IN_REVIEW" | "COUNSELING" | "LEGAL_ACTION" | "CLOSED",
  ) => {
    if (!session.isBackendLive) {
      const now = new Date().toISOString();
      setOfflineCaseDetails((prev) =>
        prev.map((c) =>
          c.id === caseId ? { ...c, status: nextStatus, updatedAt: now } : c,
        ),
      );
      setSelectedCase((prev) =>
        prev && prev.id === caseId
          ? { ...prev, status: nextStatus, updatedAt: now }
          : prev,
      );
      setCases((prev) =>
        prev.map((c) =>
          c.id === caseId ? { ...c, status: nextStatus, updatedAt: now } : c,
        ),
      );
      setNotice(`Status penanganan diperbarui menjadi ${STATUS_LABELS[nextStatus]}.`);
      return;
    }
    await apiRequest(`/mitra/cases/${caseId}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status: nextStatus }),
    });
    setNotice(`Status penanganan diperbarui menjadi ${STATUS_LABELS[nextStatus]}.`);
    await loadMitraData();
    await handleOpenCaseDetail(caseId);
  };

  const handleSendMitraNote = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedCase || !noteDraft.trim()) return;
    if (!session.isBackendLive) {
      const now = new Date().toISOString();
      const newNote = {
        id: `note-${Date.now().toString(36)}`,
        handoffId: selectedCase.id,
        senderRole: "CASE_WORKER" as const,
        senderLabel: session.alias ?? "Pendamping Mitra",
        message: noteDraft.trim(),
        createdAt: now,
      };
      setOfflineCaseDetails((prev) =>
        prev.map((c) =>
          c.id === selectedCase.id
            ? { ...c, notes: [...c.notes, newNote], updatedAt: now }
            : c,
        ),
      );
      setSelectedCase((prev) =>
        prev
          ? { ...prev, notes: [...prev.notes, newNote], updatedAt: now }
          : prev,
      );
      setNoteDraft("");
      setNotice("Catatan tindak lanjut berhasil dikirim ke brankas penyintas.");
      return;
    }
    await apiRequest(`/mitra/cases/${selectedCase.id}/notes`, {
      method: "POST",
      body: JSON.stringify({ message: noteDraft.trim() }),
    });
    setNoteDraft("");
    await handleOpenCaseDetail(selectedCase.id);
  };

  const handleCreateCode = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!newCode.trim()) return;
    const formatted = newCode.trim().toUpperCase();
    if (!session.isBackendLive) {
      const created: AccessCodeItem = {
        id: `code-${Date.now().toString(36)}`,
        code: formatted,
        partnerOrgId: null,
        issuedBy: newIssuer.trim() || "Supervisor SamarSafe",
        isActive: true,
        usedCount: 0,
        createdAt: new Date().toISOString(),
      };
      const nextCodes = [created, ...accessCodes];
      setAccessCodes(nextCodes);
      setAnalytics((prev) =>
        prev
          ? {
              ...prev,
              totalActiveAccessCodes: nextCodes.filter((c) => c.isActive)
                .length,
            }
          : prev,
      );
      setNewCode("");
      setNotice(`Kode rujukan ${formatted} berhasil diterbitkan.`);
      return;
    }
    await apiRequest("/admin/access-codes", {
      method: "POST",
      body: JSON.stringify({
        code: formatted,
        issued_by: newIssuer.trim() || "Supervisor SamarSafe",
      }),
    });
    setNewCode("");
    setNotice(`Kode rujukan ${formatted} berhasil diterbitkan.`);
    await loadAdminData();
  };

  const handleToggleCode = async (codeId: string) => {
    if (!session.isBackendLive) {
      const nextCodes = accessCodes.map((c) =>
        c.id === codeId ? { ...c, isActive: !c.isActive } : c,
      );
      setAccessCodes(nextCodes);
      setAnalytics((prev) =>
        prev
          ? {
              ...prev,
              totalActiveAccessCodes: nextCodes.filter((c) => c.isActive)
                .length,
            }
          : prev,
      );
      return;
    }
    await apiRequest(`/admin/access-codes/${codeId}/toggle`, {
      method: "PATCH",
    });
    await loadAdminData();
  };

  const handleTogglePartner = async (partnerId: string) => {
    if (!session.isBackendLive) {
      const nextPartners = partners.map((org) =>
        org.id === partnerId ? { ...org, isVerified: !org.isVerified } : org,
      );
      setPartners(nextPartners);
      setAnalytics((prev) =>
        prev
          ? {
              ...prev,
              totalVerifiedPartners: nextPartners.filter((o) => o.isVerified)
                .length,
            }
          : prev,
      );
      return;
    }
    await apiRequest(`/admin/partners/${partnerId}/verify`, {
      method: "PATCH",
    });
    await loadAdminData();
  };

  if (
    !session.isAuthenticated ||
    (session.role !== "CASE_WORKER" && session.role !== "SYSTEM_ADMIN")
  ) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--vault-bg)] p-4">
        <div className="max-w-md border border-[var(--hairline-strong)] bg-[var(--paper-sheet)] p-6 text-center">
          <p className="font-serif text-xl font-medium text-[var(--ink)]">
            Sesi Pendamping / Supervisor Belum Aktif
          </p>
          <p className="mt-2 font-sans text-sm text-[var(--ink-secondary)]">
            Silakan masuk melalui portal login pendamping terlebih dahulu.
          </p>
          <Link
            href="/mitra/login"
            className="mt-5 inline-flex min-h-[42px] items-center border border-[var(--ink)] bg-[var(--ink)] px-5 font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--paper)]"
          >
            Ke Halaman Login Mitra
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--paper)] text-[var(--ink)]">
      <header className="sticky top-0 z-30 border-b border-[var(--hairline)] bg-[#EFE9DD]/90 backdrop-blur-[12px]">
        <div className="mx-auto flex h-[58px] max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="font-serif text-[19px] font-medium tracking-[-0.01em] text-[var(--ink)]"
            >
              SamarSafe<span className="text-[var(--ink-blue)]">.</span>
            </Link>
            <div className="hidden border-l border-[var(--hairline)] pl-4 sm:block">
              <p className="text-xs font-semibold text-[var(--ink)]">
                {session.role === "SYSTEM_ADMIN"
                  ? "Panel Supervisor & Pengelola Layanan"
                  : `Portal Pendamping — ${session.partnerOrgName ?? "Lembaga Mitra"}`}
              </p>
              <p className="font-mono text-[10px] uppercase tracking-[0.06em] text-[var(--ink-muted)]">
                {session.alias}
              </p>
            </div>
          </div>

          <Button
            variant="vault-outline"
            size="sm"
            onClick={() => {
              wipeSession();
              router.replace("/mitra/login");
            }}
          >
            <ExitIcon className="h-3.5 w-3.5" strokeWidth={ICON_STROKE_WIDTH} />
            Keluar Sesi
          </Button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
        {notice && (
          <div
            role="status"
            className="border border-[var(--verified-ink)]/40 bg-[var(--verified-tint)] px-4 py-3 text-xs font-medium text-[var(--verified-ink)]"
          >
            {notice}
          </div>
        )}

        {session.role === "SYSTEM_ADMIN" ? (
          /* ================= SUPERVISOR / SYSTEM_ADMIN ================= */
          <div className="space-y-6">
            <div className="border border-[var(--ink-blue)]/35 bg-[var(--paper-deep)] p-4 text-xs text-[var(--ink)]">
              <p className="flex items-center gap-2 font-semibold text-[var(--ink-blue)]">
                <LockIcon className="h-4 w-4" strokeWidth={ICON_STROKE_WIDTH} />
                Perlindungan Privasi Penyintas Aktif
              </p>
              <p className="mt-1.5 font-sans text-sm leading-relaxed text-[var(--ink-secondary)]">
                Akun Supervisor hanya mengelola verifikasi lembaga mitra,
                penerbitan kode rujukan, dan ringkasan statistik layanan. Isi
                berkas bukti terenkripsi AES-256 dan catatan kronologi penyintas
                sepenuhnya terkunci dan tidak dapat dibuka dari panel ini.
              </p>
            </div>

            {analytics && (
              <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="border border-[var(--hairline)] bg-[var(--paper-sheet)] p-5">
                  <p className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.07em] text-[var(--ink-muted)]">
                    Lembaga Terverifikasi
                    <OrgIcon
                      className="h-4 w-4 text-[var(--ink-blue)]"
                      strokeWidth={ICON_STROKE_WIDTH}
                    />
                  </p>
                  <p className="mt-2 font-mono text-2xl font-bold text-[var(--ink)]">
                    {analytics.totalVerifiedPartners}
                  </p>
                </div>
                <div className="border border-[var(--hairline)] bg-[var(--paper-sheet)] p-5">
                  <p className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.07em] text-[var(--ink-muted)]">
                    Kode Rujukan Aktif
                    <KeyIcon
                      className="h-4 w-4 text-[var(--ink-blue)]"
                      strokeWidth={ICON_STROKE_WIDTH}
                    />
                  </p>
                  <p className="mt-2 font-mono text-2xl font-bold text-[var(--ink)]">
                    {analytics.totalActiveAccessCodes}
                  </p>
                </div>
                <div className="border border-[var(--hairline)] bg-[var(--paper-sheet)] p-5">
                  <p className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.07em] text-[var(--ink-muted)]">
                    Total Pengajuan Pendampingan
                    <AnalyticsIcon
                      className="h-4 w-4 text-[var(--ink-blue)]"
                      strokeWidth={ICON_STROKE_WIDTH}
                    />
                  </p>
                  <p className="mt-2 font-mono text-2xl font-bold text-[var(--ink)]">
                    {analytics.totalHandoffs}
                  </p>
                </div>
              </section>
            )}

            {/* Manajemen Kode Rujukan */}
            <section className="border border-[var(--hairline)] bg-[var(--paper-sheet)] p-5">
              <h2 className="font-serif text-xl font-medium text-[var(--ink)]">
                Penerbitan Kode Rujukan Mitra
              </h2>
              <form
                onSubmit={handleCreateCode}
                className="mt-4 flex flex-wrap gap-2"
              >
                <input
                  type="text"
                  value={newCode}
                  onChange={(event) => setNewCode(event.target.value)}
                  placeholder="Kode baru (misal: LBH-JATENG26)"
                  className="min-h-[40px] flex-1 border border-[var(--hairline-strong)] bg-[var(--paper)] px-3 font-mono text-xs uppercase"
                />
                <input
                  type="text"
                  value={newIssuer}
                  onChange={(event) => setNewIssuer(event.target.value)}
                  placeholder="Nama penerbit"
                  className="min-h-[40px] w-52 border border-[var(--hairline-strong)] bg-[var(--paper)] px-3 text-xs"
                />
                <Button type="submit" variant="vault-primary" size="sm">
                  Terbitkan Kode
                </Button>
              </form>

              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[var(--hairline)] font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--ink-muted)]">
                      <th className="py-2.5 font-bold">Kode</th>
                      <th className="py-2.5 font-bold">Penerbit</th>
                      <th className="py-2.5 font-bold">Digunakan</th>
                      <th className="py-2.5 font-bold">Status</th>
                      <th className="py-2.5 font-bold">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--hairline)]">
                    {accessCodes.map((c) => (
                      <tr key={c.id}>
                        <td className="py-3 font-mono font-bold text-[var(--ink)]">
                          {c.code}
                        </td>
                        <td className="py-3 text-[var(--ink-secondary)]">
                          {c.issuedBy}
                        </td>
                        <td className="py-3 font-mono">{c.usedCount}x</td>
                        <td className="py-3">
                          <Badge
                            tone={c.isActive ? "vault-verified" : "vault-danger"}
                          >
                            {c.isActive ? "Aktif" : "Nonaktif"}
                          </Badge>
                        </td>
                        <td className="py-3">
                          <button
                            type="button"
                            onClick={() => handleToggleCode(c.id)}
                            className="font-mono text-[11px] font-bold uppercase tracking-[0.06em] text-[var(--ink-blue)] hover:underline cursor-pointer"
                          >
                            {c.isActive ? "Nonaktifkan" : "Aktifkan"}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Verifikasi Lembaga Mitra */}
            <section className="border border-[var(--hairline)] bg-[var(--paper-sheet)] p-5">
              <h2 className="font-serif text-xl font-medium text-[var(--ink)]">
                Verifikasi Direktori Lembaga Mitra
              </h2>
              <div className="mt-4 divide-y divide-[var(--hairline)] border-t border-[var(--hairline)]">
                {partners.map((org) => (
                  <div
                    key={org.id}
                    className="flex flex-wrap items-center justify-between gap-2 py-3.5 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-[var(--ink)]">
                        {org.organizationName}
                      </p>
                      <p className="mt-0.5 text-[var(--ink-secondary)]">
                        {org.serviceType} · {org.city}, {org.province}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge
                        tone={org.isVerified ? "vault-verified" : "vault-warning"}
                      >
                        {org.isVerified ? "Terverifikasi" : "Menunggu Verifikasi"}
                      </Badge>
                      <Button
                        variant="vault-outline"
                        size="sm"
                        onClick={() => handleTogglePartner(org.id)}
                      >
                        {org.isVerified ? "Tangguhkan" : "Verifikasi"}
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        ) : (
          /* ================= CASE_WORKER (PENDAMPING MITRA) ================= */
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <section className="space-y-3 lg:col-span-5">
              <h2 className="font-serif text-xl font-medium text-[var(--ink)]">
                Kasus Masuk Terotorisasi ({cases.length})
              </h2>
              {cases.length > 0 ? (
                cases.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleOpenCaseDetail(item.id)}
                    className={`w-full border p-4 text-left transition-colors cursor-pointer ${
                      selectedCase?.id === item.id
                        ? "border-[var(--ink-blue)] bg-[var(--paper-deep)]"
                        : "border-[var(--hairline)] bg-[var(--paper-sheet)] hover:border-[var(--ink)]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-bold text-[var(--ink-blue)]">
                        {item.caseCode}
                      </span>
                      <Badge tone="vault-primary">
                        {STATUS_LABELS[item.status]}
                      </Badge>
                    </div>
                    <p className="mt-2 text-sm font-semibold text-[var(--ink)]">
                      Alias Penyintas: {item.survivorAlias}
                    </p>
                    <p className="mt-1 text-xs text-[var(--ink-secondary)]">
                      {item.sharedEvidenceIds.length} bukti diizinkan ·{" "}
                      {formatUtcTimestamp(item.updatedAt)}
                    </p>
                  </button>
                ))
              ) : (
                <div className="border border-[var(--hairline)] bg-[var(--paper-sheet)] p-6 text-center text-xs text-[var(--ink-secondary)]">
                  Belum ada pengajuan pendampingan aktif untuk lembaga Anda.
                </div>
              )}
            </section>

            <section className="lg:col-span-7">
              {selectedCase ? (
                <div className="space-y-5 border border-[var(--hairline-strong)] bg-[var(--paper-sheet)] p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--hairline)] pb-4">
                    <div>
                      <span className="font-mono text-xs font-bold text-[var(--ink-blue)]">
                        {selectedCase.caseCode}
                      </span>
                      <h2 className="mt-1 font-serif text-2xl font-medium text-[var(--ink)]">
                        Kasus Penyintas: {selectedCase.survivorAlias}
                      </h2>
                      <p className="mt-1.5 font-sans text-sm leading-relaxed text-[var(--ink-secondary)]">
                        {selectedCase.survivorNote}
                      </p>
                    </div>

                    <select
                      aria-label="Perbarui status penanganan"
                      value={selectedCase.status}
                      onChange={(event) =>
                        handleStatusChange(
                          selectedCase.id,
                          event.target.value as
                            | "IN_REVIEW"
                            | "COUNSELING"
                            | "LEGAL_ACTION"
                            | "CLOSED",
                        )
                      }
                      className="min-h-[40px] border border-[var(--hairline-strong)] bg-[var(--paper)] px-3 font-mono text-xs font-bold text-[var(--ink)]"
                    >
                      <option value="SUBMITTED" disabled>
                        Diajukan
                      </option>
                      {MITRA_STATUS_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Bukti yang Diizinkan Penyintas (Tetap Default Blur) */}
                  <div>
                    <h3 className="text-sm font-semibold text-[var(--ink)]">
                      Bukti yang Diizinkan Penyintas (
                      {selectedCase.sharedEvidences.length})
                    </h3>
                    <div className="mt-2.5 space-y-2.5">
                      {selectedCase.sharedEvidences.map((ev) => {
                        const isRev = Boolean(revealedIds[ev.id]);
                        return (
                          <div
                            key={ev.id}
                            className="border border-[var(--hairline)] bg-[var(--paper)] p-3.5"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <p className="text-xs font-semibold text-[var(--ink)]">
                                {ev.evidenceCode} — {ev.originalFilename}
                              </p>
                              <button
                                type="button"
                                onClick={() =>
                                  setRevealedIds((prev) => ({
                                    ...prev,
                                    [ev.id]: !prev[ev.id],
                                  }))
                                }
                                className="inline-flex items-center gap-1 border border-[var(--hairline-strong)] px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.06em] cursor-pointer hover:border-[var(--ink-blue)] hover:text-[var(--ink-blue)]"
                              >
                                {isRev ? (
                                  <>
                                    <HideIcon
                                      className="h-3 w-3"
                                      strokeWidth={ICON_STROKE_WIDTH}
                                    />
                                    Samarkan
                                  </>
                                ) : (
                                  <>
                                    <RevealIcon
                                      className="h-3 w-3"
                                      strokeWidth={ICON_STROKE_WIDTH}
                                    />
                                    Tampilkan Detail
                                  </>
                                )}
                              </button>
                            </div>
                            <div
                              data-revealed={isRev ? "true" : "false"}
                              className="evidence-blur mt-2.5 space-y-2"
                            >
                              <p className="text-xs leading-relaxed text-[var(--ink-secondary)]">
                                {ev.description}
                              </p>
                              <HashBadge hash={ev.sha256Hash} />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Kronologi (bila diizinkan) */}
                  {selectedCase.includeChronology &&
                    selectedCase.chronologyEntries.length > 0 && (
                      <div>
                        <h3 className="text-sm font-semibold text-[var(--ink)]">
                          Ringkasan Kronologi (
                          {selectedCase.chronologyEntries.length})
                        </h3>
                        <ul className="mt-2 space-y-2">
                          {selectedCase.chronologyEntries.map((c) => (
                            <li
                              key={c.id}
                              className="border border-[var(--hairline)] bg-[var(--paper)] p-3 text-xs"
                            >
                              <p className="font-semibold text-[var(--ink)]">
                                {c.title} ({c.category})
                              </p>
                              <p className="mt-1 leading-relaxed text-[var(--ink-secondary)]">
                                {c.narrative}
                              </p>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                  {/* Balas Pesan Aman */}
                  <div className="border-t border-[var(--hairline)] pt-4">
                    <h3 className="text-sm font-semibold text-[var(--ink)]">
                      Catatan Tindak Lanjut ({selectedCase.notes.length})
                    </h3>
                    <ul className="mt-2 space-y-2">
                      {selectedCase.notes.map((n) => (
                        <li
                          key={n.id}
                          className="border border-[var(--hairline)] bg-[var(--paper)] p-3 text-xs"
                        >
                          <div className="flex justify-between font-semibold">
                            <span>{n.senderLabel}</span>
                            <span className="font-mono text-[10px] text-[var(--ink-muted)]">
                              {formatUtcTimestamp(n.createdAt)}
                            </span>
                          </div>
                          <p className="mt-1.5 leading-relaxed text-[var(--ink-secondary)]">
                            {n.message}
                          </p>
                        </li>
                      ))}
                    </ul>

                    <form
                      onSubmit={handleSendMitraNote}
                      className="mt-3 flex gap-2"
                    >
                      <input
                        type="text"
                        value={noteDraft}
                        onChange={(event) => setNoteDraft(event.target.value)}
                        placeholder="Kirim arahan atau jadwal konsultasi ke brankas penyintas..."
                        className="min-h-[40px] flex-1 border border-[var(--hairline-strong)] bg-[var(--paper)] px-3 text-xs"
                      />
                      <Button type="submit" variant="vault-primary" size="sm">
                        <SendIcon
                          className="h-3.5 w-3.5"
                          strokeWidth={ICON_STROKE_WIDTH}
                        />
                        Kirim
                      </Button>
                    </form>
                  </div>
                </div>
              ) : (
                <div className="border border-[var(--hairline)] bg-[var(--paper-sheet)] p-10 text-center text-sm text-[var(--ink-secondary)]">
                  Pilih salah satu kasus masuk di sebelah kiri untuk meninjau
                  bukti yang telah diizinkan penyintas.
                </div>
              )}
            </section>
          </div>
        )}
      </main>
    </div>
  );
}
