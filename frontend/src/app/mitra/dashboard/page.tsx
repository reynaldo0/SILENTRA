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

export default function MitraDashboardPage() {
  const router = useRouter();
  const { session, wipeSession } = useVaultAuth();

  // Case Worker state
  const [cases, setCases] = useState<CaseHandoff[]>([]);
  const [selectedCase, setSelectedCase] = useState<MitraCaseDetail | null>(null);
  const [noteDraft, setNoteDraft] = useState("");
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});

  // Admin state (Zero-Knowledge)
  const [analytics, setAnalytics] = useState<AdminAnalytics | null>(null);
  const [accessCodes, setAccessCodes] = useState<AccessCodeItem[]>([]);
  const [partners, setPartners] = useState<SupportOrganization[]>([]);
  const [newCode, setNewCode] = useState("");
  const [newIssuer, setNewIssuer] = useState("Admin SamarSafe");
  const [notice, setNotice] = useState<string | null>(null);

  const BrandIcon = AppIcons.vaultBrand;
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
    if (!session.isBackendLive) return;
    try {
      const rows = await apiRequest<BackendCaseDto[]>("/mitra/cases");
      setCases(rows.map(mapCaseDto));
    } catch {
      setCases([]);
    }
  }, [session.isBackendLive]);

  const loadAdminData = useCallback(async () => {
    if (!session.isBackendLive) {
      setAnalytics({
        totalVerifiedPartners: 5,
        totalActiveAccessCodes: 5,
        totalHandoffs: 0,
        handoffsByStatus: {},
        activeCasesByPartner: {},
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
  }, [session.isBackendLive]);

  useEffect(() => {
    if (!session.isAuthenticated) return;
    if (session.role === "CASE_WORKER") {
      void loadMitraData();
    } else if (session.role === "SYSTEM_ADMIN") {
      void loadAdminData();
    }
  }, [session.isAuthenticated, session.role, loadMitraData, loadAdminData]);

  const handleOpenCaseDetail = async (caseId: string) => {
    if (!session.isBackendLive) return;
    try {
      const dto = await apiRequest<BackendCaseDetailDto>(`/mitra/cases/${caseId}`);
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
    await apiRequest(`/mitra/cases/${caseId}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status: nextStatus }),
    });
    setNotice(`Status kasus diperbarui menjadi ${nextStatus}.`);
    await loadMitraData();
    await handleOpenCaseDetail(caseId);
  };

  const handleSendMitraNote = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedCase || !noteDraft.trim()) return;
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
    await apiRequest("/admin/access-codes", {
      method: "POST",
      body: JSON.stringify({
        code: newCode.trim().toUpperCase(),
        issued_by: newIssuer.trim() || "Admin SamarSafe",
      }),
    });
    setNewCode("");
    setNotice("Kode rujukan baru berhasil diterbitkan.");
    await loadAdminData();
  };

  const handleToggleCode = async (codeId: string) => {
    await apiRequest(`/admin/access-codes/${codeId}/toggle`, {
      method: "PATCH",
    });
    await loadAdminData();
  };

  const handleTogglePartner = async (partnerId: string) => {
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
        <div className="max-w-md rounded-[var(--radius-md)] border border-[var(--vault-border)] bg-[var(--vault-surface)] p-6 text-center">
          <p className="text-sm font-semibold text-[var(--vault-ink)]">
            Sesi Staf Mitra / Admin Belum Aktif
          </p>
          <p className="mt-1.5 text-xs text-[var(--vault-muted)]">
            Silakan masuk melalui portal login staf terlebih dahulu.
          </p>
          <Link
            href="/mitra/login"
            className="mt-4 inline-flex min-h-[42px] items-center rounded-[var(--radius-sm)] bg-[var(--vault-primary)] px-4 text-xs font-medium text-white"
          >
            Ke Halaman Login Mitra
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--vault-bg)] text-[var(--vault-ink)]">
      <header className="sticky top-0 z-30 border-b border-[var(--vault-border)] bg-[var(--vault-surface)]">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--vault-primary)] text-white">
              <BrandIcon className="h-5 w-5" strokeWidth={ICON_STROKE_WIDTH} />
            </span>
            <div>
              <p className="text-sm font-semibold text-[var(--vault-ink)]">
                {session.role === "SYSTEM_ADMIN"
                  ? "SamarSafe Zero-Knowledge Admin"
                  : `Portal Pendamping — ${session.partnerOrgName ?? "Mitra"}`}
              </p>
              <p className="text-xs text-[var(--vault-muted)]">
                {session.alias} • Role:{" "}
                <span className="font-mono">{session.role}</span>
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
            <ExitIcon className="h-4 w-4" strokeWidth={ICON_STROKE_WIDTH} />
            Keluar Sesi
          </Button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
        {notice && (
          <div
            role="status"
            className="rounded-[var(--radius-sm)] border border-[#BBF7D0] bg-[var(--vault-verified-soft)] px-4 py-3 text-xs text-[var(--vault-verified)]"
          >
            {notice}
          </div>
        )}

        {session.role === "SYSTEM_ADMIN" ? (
          /* ================= SYSTEM_ADMIN (ZERO-KNOWLEDGE) ================= */
          <div className="space-y-6">
            <div className="rounded-[var(--radius-md)] border border-[#CCFBF1] bg-[var(--vault-primary-soft)] p-4 text-xs text-[var(--vault-primary)]">
              <p className="flex items-center gap-1.5 font-semibold">
                <LockIcon className="h-4 w-4" strokeWidth={ICON_STROKE_WIDTH} />
                Arsitektur Zero-Knowledge Admin Aktif
              </p>
              <p className="mt-1">
                Akun Administrator secara teknis tidak memiliki akses maupun
                endpoint untuk melihat bukti digital (<code>evidences</code>)
                atau kronologi (<code>chronology_entries</code>) penyintas.
              </p>
            </div>

            {analytics && (
              <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="rounded-[var(--radius-md)] border border-[var(--vault-border)] bg-[var(--vault-surface)] p-5">
                  <p className="flex items-center justify-between text-xs text-[var(--vault-muted)]">
                    Lembaga Terverifikasi
                    <OrgIcon className="h-4 w-4 text-[var(--vault-primary)]" strokeWidth={ICON_STROKE_WIDTH} />
                  </p>
                  <p className="mt-2 font-mono text-2xl font-semibold">
                    {analytics.totalVerifiedPartners}
                  </p>
                </div>
                <div className="rounded-[var(--radius-md)] border border-[var(--vault-border)] bg-[var(--vault-surface)] p-5">
                  <p className="flex items-center justify-between text-xs text-[var(--vault-muted)]">
                    Kode Rujukan Aktif
                    <KeyIcon className="h-4 w-4 text-[var(--vault-primary)]" strokeWidth={ICON_STROKE_WIDTH} />
                  </p>
                  <p className="mt-2 font-mono text-2xl font-semibold">
                    {analytics.totalActiveAccessCodes}
                  </p>
                </div>
                <div className="rounded-[var(--radius-md)] border border-[var(--vault-border)] bg-[var(--vault-surface)] p-5">
                  <p className="flex items-center justify-between text-xs text-[var(--vault-muted)]">
                    Total Pengajuan Pendampingan
                    <AnalyticsIcon className="h-4 w-4 text-[var(--vault-primary)]" strokeWidth={ICON_STROKE_WIDTH} />
                  </p>
                  <p className="mt-2 font-mono text-2xl font-semibold">
                    {analytics.totalHandoffs}
                  </p>
                </div>
              </section>
            )}

            {/* Manajemen Kode Rujukan */}
            <section className="rounded-[var(--radius-md)] border border-[var(--vault-border)] bg-[var(--vault-surface)] p-5">
              <h2 className="text-base font-semibold text-[var(--vault-ink)]">
                Penerbitan Kode Rujukan Mitra (Access Codes)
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
                  className="min-h-[40px] flex-1 rounded-[var(--radius-sm)] border border-[var(--vault-border)] px-3 font-mono text-xs uppercase"
                />
                <input
                  type="text"
                  value={newIssuer}
                  onChange={(event) => setNewIssuer(event.target.value)}
                  placeholder="Penerbit"
                  className="min-h-[40px] w-48 rounded-[var(--radius-sm)] border border-[var(--vault-border)] px-3 text-xs"
                />
                <Button type="submit" variant="vault-primary" size="sm">
                  Terbitkan Kode
                </Button>
              </form>

              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[var(--vault-border)] text-[var(--vault-muted)]">
                      <th className="py-2 font-semibold">Kode</th>
                      <th className="py-2 font-semibold">Penerbit</th>
                      <th className="py-2 font-semibold">Digunakan</th>
                      <th className="py-2 font-semibold">Status</th>
                      <th className="py-2 font-semibold">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--vault-border)]">
                    {accessCodes.map((c) => (
                      <tr key={c.id}>
                        <td className="py-2.5 font-mono font-semibold">{c.code}</td>
                        <td className="py-2.5 text-[var(--vault-muted)]">{c.issuedBy}</td>
                        <td className="py-2.5 font-mono">{c.usedCount}x</td>
                        <td className="py-2.5">
                          <Badge tone={c.isActive ? "vault-verified" : "vault-danger"}>
                            {c.isActive ? "Aktif" : "Nonaktif"}
                          </Badge>
                        </td>
                        <td className="py-2.5">
                          <button
                            type="button"
                            onClick={() => handleToggleCode(c.id)}
                            className="text-xs font-medium text-[var(--vault-primary)] hover:underline cursor-pointer"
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
            <section className="rounded-[var(--radius-md)] border border-[var(--vault-border)] bg-[var(--vault-surface)] p-5">
              <h2 className="text-base font-semibold text-[var(--vault-ink)]">
                Verifikasi Direktori Lembaga Mitra
              </h2>
              <div className="mt-4 space-y-2">
                {partners.map((org) => (
                  <div
                    key={org.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-sm)] border border-[var(--vault-border)] p-3 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-[var(--vault-ink)]">
                        {org.organizationName}
                      </p>
                      <p className="text-[var(--vault-muted)]">
                        {org.serviceType} • {org.city}, {org.province}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge tone={org.isVerified ? "vault-verified" : "vault-warning"}>
                        {org.isVerified ? "Terverifikasi" : "Ditangguhkan"}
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
          /* ================= CASE_WORKER (CONSENT-BASED) ================= */
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <section className="space-y-3 lg:col-span-5">
              <h2 className="text-base font-semibold text-[var(--vault-ink)]">
                Kasus Masuk Terotorisasi ({cases.length})
              </h2>
              {cases.length > 0 ? (
                cases.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleOpenCaseDetail(item.id)}
                    className={`w-full rounded-[var(--radius-md)] border p-4 text-left transition-colors cursor-pointer ${
                      selectedCase?.id === item.id
                        ? "border-[var(--vault-primary)] bg-[var(--vault-primary-soft)]"
                        : "border-[var(--vault-border)] bg-[var(--vault-surface)] hover:bg-[var(--vault-bg)]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-semibold text-[var(--vault-primary)]">
                        {item.caseCode}
                      </span>
                      <Badge tone="vault-primary">{item.status}</Badge>
                    </div>
                    <p className="mt-1.5 text-sm font-semibold text-[var(--vault-ink)]">
                      Alias: {item.survivorAlias}
                    </p>
                    <p className="mt-1 text-xs text-[var(--vault-muted)]">
                      {item.sharedEvidenceIds.length} bukti diizinkan •{" "}
                      {formatUtcTimestamp(item.updatedAt)}
                    </p>
                  </button>
                ))
              ) : (
                <div className="rounded-[var(--radius-md)] border border-[var(--vault-border)] bg-[var(--vault-surface)] p-6 text-center text-xs text-[var(--vault-muted)]">
                  Belum ada pengajuan pendampingan aktif untuk lembaga Anda.
                </div>
              )}
            </section>

            <section className="lg:col-span-7">
              {selectedCase ? (
                <div className="space-y-5 rounded-[var(--radius-md)] border border-[var(--vault-border)] bg-[var(--vault-surface)] p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--vault-border)] pb-4">
                    <div>
                      <span className="font-mono text-xs font-semibold text-[var(--vault-primary)]">
                        {selectedCase.caseCode}
                      </span>
                      <h2 className="mt-1 text-lg font-semibold text-[var(--vault-ink)]">
                        Kasus Penyintas: {selectedCase.survivorAlias}
                      </h2>
                      <p className="mt-1 text-xs text-[var(--vault-muted)]">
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
                      className="min-h-[40px] rounded-[var(--radius-sm)] border border-[var(--vault-border)] bg-[var(--vault-surface)] px-3 text-xs font-medium"
                    >
                      <option value="SUBMITTED" disabled>
                        SUBMITTED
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
                    <h3 className="text-sm font-semibold text-[var(--vault-ink)]">
                      Bukti yang Diizinkan Penyintas ({selectedCase.sharedEvidences.length})
                    </h3>
                    <div className="mt-2.5 space-y-2.5">
                      {selectedCase.sharedEvidences.map((ev) => {
                        const isRev = Boolean(revealedIds[ev.id]);
                        return (
                          <div
                            key={ev.id}
                            className="rounded-[var(--radius-sm)] border border-[var(--vault-border)] p-3"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <p className="text-xs font-semibold text-[var(--vault-ink)]">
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
                                className="inline-flex items-center gap-1 rounded border border-[var(--vault-border)] px-2 py-1 text-[11px] font-medium cursor-pointer"
                              >
                                {isRev ? (
                                  <>
                                    <HideIcon className="h-3 w-3" strokeWidth={ICON_STROKE_WIDTH} />
                                    Sembunyikan
                                  </>
                                ) : (
                                  <>
                                    <RevealIcon className="h-3 w-3" strokeWidth={ICON_STROKE_WIDTH} />
                                    Tampilkan Detail
                                  </>
                                )}
                              </button>
                            </div>
                            <div
                              data-revealed={isRev ? "true" : "false"}
                              className="evidence-blur mt-2 space-y-2"
                            >
                              <p className="text-xs text-[var(--vault-muted)]">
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
                        <h3 className="text-sm font-semibold text-[var(--vault-ink)]">
                          Ringkasan Kronologi ({selectedCase.chronologyEntries.length})
                        </h3>
                        <ul className="mt-2 space-y-2">
                          {selectedCase.chronologyEntries.map((c) => (
                            <li
                              key={c.id}
                              className="rounded-[var(--radius-sm)] border border-[var(--vault-border)] bg-[var(--vault-bg)] p-3 text-xs"
                            >
                              <p className="font-semibold text-[var(--vault-ink)]">
                                {c.title} ({c.category})
                              </p>
                              <p className="mt-1 text-[var(--vault-muted)]">
                                {c.narrative}
                              </p>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                  {/* Balas Pesan Aman */}
                  <div className="border-t border-[var(--vault-border)] pt-4">
                    <h3 className="text-sm font-semibold text-[var(--vault-ink)]">
                      Catatan Tindak Lanjut ({selectedCase.notes.length})
                    </h3>
                    <ul className="mt-2 space-y-2">
                      {selectedCase.notes.map((n) => (
                        <li
                          key={n.id}
                          className="rounded-[var(--radius-sm)] border border-[var(--vault-border)] bg-[var(--vault-bg)] p-3 text-xs"
                        >
                          <div className="flex justify-between font-semibold">
                            <span>{n.senderLabel}</span>
                            <span className="font-mono text-[11px] text-[var(--vault-muted)]">
                              {formatUtcTimestamp(n.createdAt)}
                            </span>
                          </div>
                          <p className="mt-1 text-[var(--vault-muted)]">
                            {n.message}
                          </p>
                        </li>
                      ))}
                    </ul>

                    <form onSubmit={handleSendMitraNote} className="mt-3 flex gap-2">
                      <input
                        type="text"
                        value={noteDraft}
                        onChange={(event) => setNoteDraft(event.target.value)}
                        placeholder="Kirim arahan atau jadwal konsultasi ke brankas penyintas..."
                        className="min-h-[40px] flex-1 rounded-[var(--radius-sm)] border border-[var(--vault-border)] px-3 text-xs"
                      />
                      <Button type="submit" variant="vault-primary" size="sm">
                        <SendIcon className="h-3.5 w-3.5" strokeWidth={ICON_STROKE_WIDTH} />
                        Kirim
                      </Button>
                    </form>
                  </div>
                </div>
              ) : (
                <div className="rounded-[var(--radius-md)] border border-[var(--vault-border)] bg-[var(--vault-surface)] p-10 text-center text-xs text-[var(--vault-muted)]">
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
