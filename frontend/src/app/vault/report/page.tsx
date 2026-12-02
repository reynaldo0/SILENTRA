"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useVaultAuth } from "@/hooks/useVaultAuth";
import { useVaultData } from "@/hooks/useVaultData";
import { apiDownloadBlob, apiRequest } from "@/lib/api-client";
import { AppIcons, ICON_STROKE_WIDTH } from "@/lib/icon-map";

type TriageCategory =
  | "KDRT / Fisik"
  | "Kekerasan Seksual"
  | "KBGO / Digital"
  | "Psikis / Ekonomi";

type TriageUrgency = "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";
type TriageSource = "jev_ai" | "local_privacy_mode" | "fallback_local";

interface TriageRecommendation {
  urgency: TriageUrgency;
  recommended_category: TriageCategory;
  recommended_partner_id: string | null;
  recommended_partner_name: string;
  recommended_service_type: string;
  rationale: string;
  first_step_guidance: string;
  source: TriageSource;
  pii_redacted_count: number;
  immediate_danger_suggested: boolean;
}

const URGENCY_META: Record<
  TriageUrgency,
  { label: string; tone: "vault-danger" | "vault-warning" | "vault-primary" | "vault-verified" }
> = {
  CRITICAL: { label: "DARURAT", tone: "vault-danger" },
  HIGH: { label: "PRIORITAS TINGGI", tone: "vault-warning" },
  MEDIUM: { label: "PRIORITAS SEDANG", tone: "vault-primary" },
  LOW: { label: "TERKENDALI", tone: "vault-verified" },
};

const SOURCE_LABELS: Record<TriageSource, string> = {
  jev_ai: "JEV AI (Anonim)",
  local_privacy_mode: "Mode Lokal Aman",
  fallback_local: "Cadangan Lokal (Circuit Breaker)",
};

const TRIAGE_CATEGORIES: ReadonlyArray<TriageCategory> = [
  "KDRT / Fisik",
  "Kekerasan Seksual",
  "KBGO / Digital",
  "Psikis / Ekonomi",
];

const PPA_CHECKLIST = [
  "Bawa dokumen PDF Legal-Ready Dossier SILENTRA (cetak atau simpan di flashdisk aman).",
  "Simpan salinan file bukti asli (tanpa dikompresi ulang) agar kode SHA-256 tetap identik di /verify.",
  "Catat identitas saksi (jika ada) dan hasil pemeriksaan medis/visum awal bila terjadi kekerasan fisik.",
  "Ajak orang tepercaya atau pendamping dari LBH/UPTD PPA saat membuat laporan resmi ke Unit PPA Kepolisian.",
];

export default function GuidedReportCenterPage() {
  const router = useRouter();
  const { session } = useVaultAuth();
  const { evidences, chronology, supportOrgs, createHandoff } = useVaultData();

  // Langkah 1: Triage & Asisten Rekomendasi (JEV AI / Mode Lokal Aman)
  const [triageCategory, setTriageCategory] =
    useState<TriageCategory>("KBGO / Digital");
  const [isImmediateDanger, setIsImmediateDanger] = useState(false);
  const [triageSummary, setTriageSummary] = useState("");
  const [consentExternalAi, setConsentExternalAi] = useState(false);
  const [isAnalyzingTriage, setIsAnalyzingTriage] = useState(false);
  const [triageError, setTriageError] = useState<string | null>(null);
  const [triageResult, setTriageResult] = useState<TriageRecommendation | null>(
    null,
  );
  const [triageApplied, setTriageApplied] = useState(false);

  // Langkah 3: Jalur Lapor
  const [activePath, setActivePath] = useState<"partner" | "self">("partner");
  const [selectedOrgId, setSelectedOrgId] = useState<string>(
    () => supportOrgs[0]?.id ?? "",
  );
  const [selectedEvidenceIds, setSelectedEvidenceIds] = useState<string[]>(() =>
    evidences.map((ev) => ev.id),
  );
  const [includeChronology, setIncludeChronology] = useState(true);
  const [survivorNote, setSurvivorNote] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [issuedTicket, setIssuedTicket] = useState<string | null>(null);
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [checkedPpa, setCheckedPpa] = useState<number[]>([]);

  const WarningIcon = AppIcons.warning;
  const PhoneIcon = AppIcons.phone;
  const CheckCircleIcon = AppIcons.checkCircle;
  const CircleIcon = AppIcons.circle;
  const HandshakeIcon = AppIcons.handshake;
  const ExportIcon = AppIcons.exportPdf;
  const ArrowRightIcon = AppIcons.arrowRight;
  const SparklesIcon = AppIcons.tip;
  const LockIcon = AppIcons.encrypted;

  const hasEvidence = evidences.length >= 1;
  const hasChronology = chronology.length >= 1;

  const effectiveOrgId = selectedOrgId || supportOrgs[0]?.id || "";

  const runOfflineLocalTriage = (text: string): TriageRecommendation => {
    const low = text.toLowerCase();
    const isKbgo =
      /foto|video|sebar|medsos|instagram|whatsapp|dm|akun palsu|kbgo|online|daring|kuntit/.test(
        low,
      );
    const isPhysical =
      /pukul|tampar|memar|luka|fisik|cekik|kdrt|tarik|dorong/.test(low);
    const isCritical =
      isImmediateDanger ||
      /sekarang|malam ini|hari ini|bunuh|senjata|di depan rumah|darurat/.test(
        low,
      );
    const category: TriageCategory = isKbgo
      ? "KBGO / Digital"
      : isPhysical
        ? "KDRT / Fisik"
        : triageCategory;
    const urgency: TriageUrgency = isCritical
      ? "CRITICAL"
      : isPhysical || (isKbgo && low.includes("ancam"))
        ? "HIGH"
        : "MEDIUM";
    const matchedOrg =
      supportOrgs.find((o) =>
        urgency === "CRITICAL"
          ? o.serviceType === "Darurat"
          : category === "KBGO / Digital"
            ? o.serviceType === "KBGO"
            : category === "KDRT / Fisik" || category === "Kekerasan Seksual"
              ? o.serviceType === "Bantuan Hukum"
              : o.serviceType === "Psikologis",
      ) ?? supportOrgs[0];

    return {
      urgency,
      recommended_category: category,
      recommended_partner_id: matchedOrg?.id ?? null,
      recommended_partner_name:
        matchedOrg?.organizationName ?? "SAPA 129 (KemenPPPA)",
      recommended_service_type: matchedOrg?.serviceType ?? "Darurat",
      rationale:
        "Rekomendasi disusun secara lokal di perangkat Anda tanpa mengirim data ke layanan eksternal.",
      first_step_guidance:
        urgency === "CRITICAL"
          ? "Prioritaskan keselamatan fisik Anda dan hubungi SAPA 129 atau Polri 110 segera."
          : "Amankan bukti asli di Brankas Bukti lalu ajukan rujukan ke lembaga pendamping di Langkah 03.",
      source: "local_privacy_mode",
      pii_redacted_count: 0,
      immediate_danger_suggested: urgency === "CRITICAL",
    };
  };

  const handleAnalyzeTriage = async () => {
    const cleanText = triageSummary.trim();
    if (cleanText.length < 10) {
      setTriageError("Tuliskan ringkasan situasi minimal 10 karakter.");
      return;
    }
    setTriageError(null);
    setTriageApplied(false);
    setIsAnalyzingTriage(true);
    try {
      if (session.isBackendLive) {
        const res = await apiRequest<TriageRecommendation>("/triage/recommend", {
          method: "POST",
          body: JSON.stringify({
            summary_text: cleanText,
            selected_category: triageCategory,
            is_immediate_danger: isImmediateDanger,
            consent_external_ai: consentExternalAi,
          }),
        });
        setTriageResult(res);
      } else {
        setTriageResult(runOfflineLocalTriage(cleanText));
      }
    } catch {
      setTriageResult(runOfflineLocalTriage(cleanText));
    } finally {
      setIsAnalyzingTriage(false);
    }
  };

  const handleApplyTriageRecommendation = () => {
    if (!triageResult) return;
    setTriageCategory(triageResult.recommended_category);
    if (triageResult.immediate_danger_suggested) {
      setIsImmediateDanger(true);
    }
    if (triageResult.recommended_partner_id) {
      setSelectedOrgId(triageResult.recommended_partner_id);
      setActivePath("partner");
    }
    if (!survivorNote.trim() && triageSummary.trim()) {
      setSurvivorNote(triageSummary.trim());
    }
    setTriageApplied(true);
  };

  const toggleEvidence = (id: string) => {
    setSelectedEvidenceIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handleSubmitPartnerReport = async (
    event: FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();
    if (!effectiveOrgId) return;

    setIsSubmitting(true);
    try {
      const created = await createHandoff({
        partnerOrgId: effectiveOrgId,
        sharedEvidenceIds: selectedEvidenceIds,
        includeChronology,
        survivorNote:
          survivorNote.trim() ||
          `Pengajuan pendampingan kategori ${triageCategory}. Mohon arahan tindak lanjut.`,
      });
      setIssuedTicket(created.caseCode);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDownloadSelfKitPdf = async () => {
    setIsExportingPdf(true);
    try {
      const pdfBlob = await apiDownloadBlob("/dossier/export", {
        method: "POST",
        body: JSON.stringify({
          chronology_ids: chronology.map((c) => c.id),
          evidence_ids: evidences.map((e) => e.id),
          anonymous_mode: true,
        }),
      });
      const url = URL.createObjectURL(pdfBlob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `SILENTRA_Paket_Lapor_${new Date().toISOString().slice(0, 10)}.pdf`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
    } catch {
      router.replace("/vault/dossier");
    } finally {
      setIsExportingPdf(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--vault-primary)]">
          Pusat Pelaporan Terpandu
        </p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[var(--vault-ink)]">
          Panduan Melapor Secara Aman &amp; Terstruktur
        </h1>
        <p className="mt-1 text-sm text-[var(--vault-muted)]">
          Ikuti 3 langkah di bawah ini untuk menilai kondisi darurat, mengecek
          kelengkapan bukti, dan memilih jalur pelaporan yang paling aman bagi
          Anda.
        </p>
      </div>

      {/* LANGKAH 1: TRIAGE KEBUTUHAN & DARURAT */}
      <section className="rounded-[var(--radius-md)] border border-[var(--vault-border)] bg-[var(--vault-surface)] p-5 shadow-[var(--shadow-subtle)]">
        <div className="flex items-center gap-2">
          <span className="font-mono text-xs font-semibold text-[var(--vault-primary)]">
            LANGKAH 01
          </span>
          <h2 className="text-base font-semibold text-[var(--vault-ink)]">
            Triage Kebutuhan &amp; Keamanan Darurat
          </h2>
        </div>

        <div className="mt-4">
          <p className="text-xs font-medium text-[var(--vault-ink)]">
            Pilih kategori kejadian yang paling mendekati situasi Anda:
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {TRIAGE_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                aria-pressed={triageCategory === cat}
                onClick={() => setTriageCategory(cat)}
                className={`min-h-[40px] rounded-[var(--radius-sm)] px-3.5 text-xs font-medium transition-colors cursor-pointer ${
                  triageCategory === cat
                    ? "bg-[var(--vault-primary)] text-white"
                    : "border border-[var(--vault-border)] bg-[var(--vault-bg)] text-[var(--vault-ink)] hover:border-[var(--vault-primary)]"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-5 border-t border-[var(--vault-border)] pt-4">
          <p className="text-xs font-medium text-[var(--vault-ink)]">
            Apakah Anda sedang berada dalam bahaya fisik langsung saat ini?
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            <button
              type="button"
              aria-pressed={!isImmediateDanger}
              onClick={() => setIsImmediateDanger(false)}
              className={`min-h-[40px] rounded-[var(--radius-sm)] border px-3.5 text-xs font-medium cursor-pointer ${
                !isImmediateDanger
                  ? "border-[var(--vault-primary)] bg-[var(--vault-primary-soft)] text-[var(--vault-primary)]"
                  : "border-[var(--vault-border)] bg-[var(--vault-surface)] text-[var(--vault-muted)]"
              }`}
            >
              Tidak, saya berada di tempat aman
            </button>
            <button
              type="button"
              aria-pressed={isImmediateDanger}
              onClick={() => setIsImmediateDanger(true)}
              className={`min-h-[40px] rounded-[var(--radius-sm)] border px-3.5 text-xs font-medium cursor-pointer ${
                isImmediateDanger
                  ? "border-[var(--vault-danger)] bg-[var(--vault-danger-soft)] text-[var(--vault-danger)]"
                  : "border-[var(--vault-border)] bg-[var(--vault-surface)] text-[var(--vault-muted)]"
              }`}
            >
              Ya, saya butuh bantuan darurat sekarang
            </button>
          </div>

          {isImmediateDanger && (
            <div
              role="alert"
              className="mt-4 rounded-[var(--radius-md)] border border-[#FECACA] bg-[var(--vault-danger-soft)] p-4"
            >
              <p className="flex items-center gap-2 text-sm font-semibold text-[var(--vault-danger)]">
                <WarningIcon
                  className="h-4 w-4 shrink-0"
                  strokeWidth={ICON_STROKE_WIDTH}
                />
                Prioritaskan Keselamatan Fisik Anda Sekarang
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[var(--vault-danger)]">
                Jika pelaku berada di dekat Anda, segera cari tempat aman dan
                hubungi layanan darurat 24 jam di bawah ini:
              </p>
              <div className="mt-3 flex flex-wrap gap-2.5">
                <a
                  href="tel:129"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-[var(--radius-sm)] bg-[var(--vault-danger)] px-4 text-xs font-semibold text-white hover:bg-[var(--vault-danger-hover)]"
                >
                  <PhoneIcon className="h-4 w-4" strokeWidth={ICON_STROKE_WIDTH} />
                  Hubungi SAPA 129 (KemenPPPA)
                </a>
                <a
                  href="tel:110"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--vault-danger)] bg-white px-4 text-xs font-semibold text-[var(--vault-danger)]"
                >
                  <PhoneIcon className="h-4 w-4" strokeWidth={ICON_STROKE_WIDTH} />
                  Panggil Polri 110
                </a>
              </div>
            </div>
          )}
        </div>

        {/* Asisten Triage & Rekomendasi Lembaga (JEV AI / Mode Lokal Aman) */}
        <div className="mt-5 border-t border-[var(--vault-border)] pt-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--vault-ink)]">
              <SparklesIcon
                className="h-3.5 w-3.5 text-[var(--vault-primary)]"
                strokeWidth={ICON_STROKE_WIDTH}
              />
              Asisten Triage &amp; Rekomendasi Lembaga (Opsional)
            </p>
            <span className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.06em] text-[var(--vault-muted)]">
              <LockIcon className="h-3 w-3" strokeWidth={ICON_STROKE_WIDTH} />
              Berkas bukti tidak pernah dikirim ke AI
            </span>
          </div>

          <p className="mt-1 text-xs text-[var(--vault-muted)]">
            Bingung memilih lembaga yang tepat? Tuliskan ringkasan singkat
            situasi Anda <strong>tanpa menyebut nama asli, NIK, atau nomor HP</strong>.
          </p>

          <textarea
            value={triageSummary}
            onChange={(e) => setTriageSummary(e.target.value)}
            rows={3}
            maxLength={600}
            placeholder="Contoh: Mantan pasangan mengancam akan menyebarkan foto pribadi ke rekan kerja jika saya menolak bertemu..."
            className="mt-2.5 w-full rounded-[var(--radius-sm)] border border-[var(--vault-border)] bg-[var(--vault-bg)] px-3 py-2 text-xs text-[var(--vault-ink)] placeholder:text-[var(--vault-muted)] focus:border-[var(--vault-primary)] focus:outline-none"
          />

          <label className="mt-2.5 flex items-start gap-2 text-xs text-[var(--vault-muted)] cursor-pointer">
            <input
              type="checkbox"
              checked={consentExternalAi}
              onChange={(e) => setConsentExternalAi(e.target.checked)}
              className="mt-0.5 h-3.5 w-3.5 accent-[var(--vault-primary)]"
            />
            <span>
              Izinkan analisis anonim berbantuan <strong>JEV AI</strong> (nomor
              HP, email, tautan, &amp; angka sensitif otomatis disamarkan di
              server; jika tidak dicentang, analisis berjalan 100% lokal).
            </span>
          </label>

          {triageError && (
            <p className="mt-2 text-xs font-medium text-[var(--vault-danger)]">
              {triageError}
            </p>
          )}

          <div className="mt-3 flex flex-wrap items-center gap-2.5">
            <Button
              type="button"
              variant="vault-outline"
              disabled={isAnalyzingTriage}
              onClick={handleAnalyzeTriage}
            >
              <SparklesIcon
                className="h-3.5 w-3.5"
                strokeWidth={ICON_STROKE_WIDTH}
              />
              {isAnalyzingTriage
                ? "Menganalisis situasi..."
                : "Analisis & Rekomendasikan Lembaga"}
            </Button>
          </div>

          {triageResult && (
            <div className="mt-4 border border-[var(--vault-border)] bg-[var(--vault-bg)] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone={URGENCY_META[triageResult.urgency].tone}>
                    {URGENCY_META[triageResult.urgency].label}
                  </Badge>
                  <Badge tone="vault-primary">
                    {triageResult.recommended_category}
                  </Badge>
                </div>
                <Badge tone="neutral">
                  {SOURCE_LABELS[triageResult.source]}
                </Badge>
              </div>

              <p className="mt-3 text-xs font-semibold text-[var(--vault-ink)]">
                Lembaga Direkomendasikan: {triageResult.recommended_partner_name}{" "}
                <span className="font-normal text-[var(--vault-muted)]">
                  ({triageResult.recommended_service_type})
                </span>
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[var(--vault-muted)]">
                {triageResult.rationale}
              </p>
              <p className="mt-2 border-l-2 border-[var(--vault-primary)] pl-2.5 text-xs text-[var(--vault-ink)]">
                <strong>Langkah Awal:</strong> {triageResult.first_step_guidance}
              </p>

              {triageResult.pii_redacted_count > 0 && (
                <p className="mt-2 font-mono text-[10px] text-[var(--verified-ink)]">
                  Privasi terjaga: {triageResult.pii_redacted_count} data
                  sensitif (nomor/email/tautan) otomatis disamarkan sebelum
                  analisis.
                </p>
              )}

              <div className="mt-3 flex flex-wrap items-center gap-2">
                <Button
                  type="button"
                  variant="vault-primary"
                  onClick={handleApplyTriageRecommendation}
                >
                  {triageApplied
                    ? "Rekomendasi Diterapkan ke Langkah 03"
                    : "Terapkan Rekomendasi ke Formulir"}
                </Button>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* LANGKAH 2: READINESS CHECKER */}
      <section className="rounded-[var(--radius-md)] border border-[var(--vault-border)] bg-[var(--vault-surface)] p-5 shadow-[var(--shadow-subtle)]">
        <div className="flex items-center gap-2">
          <span className="font-mono text-xs font-semibold text-[var(--vault-primary)]">
            LANGKAH 02
          </span>
          <h2 className="text-base font-semibold text-[var(--vault-ink)]">
            Cek Kesiapan Berkas Otomatis (Readiness Checker)
          </h2>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="flex items-center justify-between gap-3 rounded-[var(--radius-sm)] border border-[var(--vault-border)] bg-[var(--vault-bg)] p-3.5">
            <div className="flex items-start gap-2.5">
              {hasEvidence ? (
                <CheckCircleIcon
                  className="mt-0.5 h-5 w-5 shrink-0 text-[var(--vault-verified)]"
                  strokeWidth={ICON_STROKE_WIDTH}
                />
              ) : (
                <CircleIcon
                  className="mt-0.5 h-5 w-5 shrink-0 text-[var(--vault-warning)]"
                  strokeWidth={ICON_STROKE_WIDTH}
                />
              )}
              <div>
                <p className="text-xs font-semibold text-[var(--vault-ink)]">
                  Bukti Tersegel SHA-256
                </p>
                <p className="text-xs text-[var(--vault-muted)]">
                  {hasEvidence
                    ? `${evidences.length} bukti siap dilampirkan`
                    : "Belum ada bukti tersimpan"}
                </p>
              </div>
            </div>

            {!hasEvidence && (
              <Link
                href="/vault/evidence"
                className="shrink-0 rounded-[var(--radius-sm)] bg-[var(--vault-primary)] px-3 py-1.5 text-xs font-medium text-white"
              >
                Unggah Bukti
              </Link>
            )}
          </div>

          <div className="flex items-center justify-between gap-3 rounded-[var(--radius-sm)] border border-[var(--vault-border)] bg-[var(--vault-bg)] p-3.5">
            <div className="flex items-start gap-2.5">
              {hasChronology ? (
                <CheckCircleIcon
                  className="mt-0.5 h-5 w-5 shrink-0 text-[var(--vault-verified)]"
                  strokeWidth={ICON_STROKE_WIDTH}
                />
              ) : (
                <CircleIcon
                  className="mt-0.5 h-5 w-5 shrink-0 text-[var(--vault-warning)]"
                  strokeWidth={ICON_STROKE_WIDTH}
                />
              )}
              <div>
                <p className="text-xs font-semibold text-[var(--vault-ink)]">
                  Kronologi Kejadian 5W1H
                </p>
                <p className="text-xs text-[var(--vault-muted)]">
                  {hasChronology
                    ? `${chronology.length} entri kronologi tercatat`
                    : "Belum ada catatan kronologi"}
                </p>
              </div>
            </div>

            {!hasChronology && (
              <Link
                href="/vault/chronology"
                className="shrink-0 rounded-[var(--radius-sm)] bg-[var(--vault-primary)] px-3 py-1.5 text-xs font-medium text-white"
              >
                Susun Kronologi
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* LANGKAH 3: PILIH JALUR LAPOR NYATA */}
      <section className="rounded-[var(--radius-md)] border border-[var(--vault-border)] bg-[var(--vault-surface)] p-5 shadow-[var(--shadow-subtle)]">
        <div className="flex items-center gap-2">
          <span className="font-mono text-xs font-semibold text-[var(--vault-primary)]">
            LANGKAH 03
          </span>
          <h2 className="text-base font-semibold text-[var(--vault-ink)]">
            Pilih Jalur Pelaporan Nyata
          </h2>
        </div>

        <div
          role="tablist"
          aria-label="Jalur pelaporan"
          className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activePath === "partner"}
            onClick={() => setActivePath("partner")}
            className={`rounded-[var(--radius-md)] border p-4 text-left transition-colors cursor-pointer ${
              activePath === "partner"
                ? "border-[var(--vault-primary)] bg-[var(--vault-primary-soft)]"
                : "border-[var(--vault-border)] bg-[var(--vault-bg)] hover:border-[var(--vault-primary)]"
            }`}
          >
            <div className="flex items-center gap-2 text-sm font-semibold text-[var(--vault-ink)]">
              <HandshakeIcon
                className="h-4 w-4 text-[var(--vault-primary)]"
                strokeWidth={ICON_STROKE_WIDTH}
              />
              Jalur A — Kirim ke Lembaga Pendamping
            </div>
            <p className="mt-1 text-xs text-[var(--vault-muted)]">
              Consent-Based Case Handoff ke SAPA 129, LBH APIK, UPTD PPA, atau
              SAFEnet. Anda bebas mencabut akses kapan saja.
            </p>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activePath === "self"}
            onClick={() => setActivePath("self")}
            className={`rounded-[var(--radius-md)] border p-4 text-left transition-colors cursor-pointer ${
              activePath === "self"
                ? "border-[var(--vault-primary)] bg-[var(--vault-primary-soft)]"
                : "border-[var(--vault-border)] bg-[var(--vault-bg)] hover:border-[var(--vault-primary)]"
            }`}
          >
            <div className="flex items-center gap-2 text-sm font-semibold text-[var(--vault-ink)]">
              <ExportIcon
                className="h-4 w-4 text-[var(--vault-primary)]"
                strokeWidth={ICON_STROKE_WIDTH}
              />
              Jalur B — Paket Lapor Mandiri (Self-Reporting Kit)
            </div>
            <p className="mt-1 text-xs text-[var(--vault-muted)]">
              Unduh 1-klik PDF Legal-Ready Dossier berisi kronologi 5W1H,
              inventaris SHA-256, tautan /verify, dan checklist Unit PPA.
            </p>
          </button>
        </div>

        {activePath === "partner" ? (
          <div className="mt-6 border-t border-[var(--vault-border)] pt-5">
            {issuedTicket ? (
              <div className="rounded-[var(--radius-md)] border border-[#BBF7D0] bg-[var(--vault-verified-soft)] p-5">
                <Badge tone="vault-verified">Pengajuan Terkirim Aman</Badge>
                <h3 className="mt-2 text-base font-semibold text-[var(--vault-ink)]">
                  Tiket Pendampingan Diterbitkan:{" "}
                  <span className="font-mono text-[var(--vault-verified)]">
                    {issuedTicket}
                  </span>
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[var(--vault-muted)]">
                  Hanya bukti yang Anda centang yang dapat dibuka oleh staf
                  lembaga tujuan. Anda dapat memantau status penanganan,
                  berkirim pesan aman, atau mencabut akses kapan saja.
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Link
                    href="/vault/cases"
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-[var(--radius-sm)] bg-[var(--vault-primary)] px-4 text-xs font-semibold text-white"
                  >
                    Pantau Tiket di Tindak Lanjut
                    <ArrowRightIcon
                      className="h-3.5 w-3.5"
                      strokeWidth={ICON_STROKE_WIDTH}
                    />
                  </Link>
                  <Button
                    variant="vault-outline"
                    size="sm"
                    onClick={() => setIssuedTicket(null)}
                  >
                    Buat Pengajuan Lain
                  </Button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmitPartnerReport} className="space-y-4">
                <div>
                  <label
                    htmlFor="report-partner"
                    className="block text-xs font-medium text-[var(--vault-ink)]"
                  >
                    Pilih Lembaga Pendamping Terverifikasi
                  </label>
                  <select
                    id="report-partner"
                    value={effectiveOrgId}
                    onChange={(event) => setSelectedOrgId(event.target.value)}
                    className="mt-1.5 min-h-[44px] w-full rounded-[var(--radius-sm)] border border-[var(--vault-border)] bg-[var(--vault-surface)] px-3 text-sm text-[var(--vault-ink)]"
                  >
                    {supportOrgs.map((org) => (
                      <option key={org.id} value={org.id}>
                        {org.organizationName} — {org.serviceType} ({org.province})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <p className="text-xs font-medium text-[var(--vault-ink)]">
                    Centang Bukti yang Diizinkan Dibuka Lembaga (
                    {selectedEvidenceIds.length}/{evidences.length})
                  </p>
                  <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {evidences.map((ev) => (
                      <label
                        key={ev.id}
                        className="flex cursor-pointer items-start gap-2 rounded-[var(--radius-sm)] border border-[var(--vault-border)] p-2.5 text-xs hover:bg-[var(--vault-bg)]"
                      >
                        <input
                          type="checkbox"
                          checked={selectedEvidenceIds.includes(ev.id)}
                          onChange={() => toggleEvidence(ev.id)}
                          className="mt-0.5 h-4 w-4 accent-[var(--vault-primary)]"
                        />
                        <span className="min-w-0">
                          <strong className="block truncate text-[var(--vault-ink)]">
                            {ev.evidenceCode} — {ev.originalFilename}
                          </strong>
                          <span className="text-[var(--vault-muted)]">
                            {ev.category}
                          </span>
                        </span>
                      </label>
                    ))}
                  </div>
                </div>

                <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-[var(--vault-ink)]">
                  <input
                    type="checkbox"
                    checked={includeChronology}
                    onChange={(event) =>
                      setIncludeChronology(event.target.checked)
                    }
                    className="h-4 w-4 accent-[var(--vault-primary)]"
                  />
                  Izinkan lembaga membaca ringkasan kronologi kejadian
                </label>

                <div>
                  <label
                    htmlFor="report-note"
                    className="block text-xs font-medium text-[var(--vault-ink)]"
                  >
                    Catatan Kebutuhan Pendampingan (Opsional)
                  </label>
                  <textarea
                    id="report-note"
                    rows={3}
                    value={survivorNote}
                    onChange={(event) => setSurvivorNote(event.target.value)}
                    placeholder="Contoh: Saya membutuhkan konsultasi hukum awal dan panduan pelaporan ke Unit PPA."
                    className="mt-1.5 w-full rounded-[var(--radius-sm)] border border-[var(--vault-border)] bg-[var(--vault-surface)] p-3 text-xs text-[var(--vault-ink)]"
                  />
                </div>

                <div className="flex justify-end">
                  <Button
                    type="submit"
                    variant="vault-primary"
                    disabled={isSubmitting || !effectiveOrgId}
                  >
                    <HandshakeIcon
                      className="h-4 w-4"
                      strokeWidth={ICON_STROKE_WIDTH}
                    />
                    {isSubmitting
                      ? "Mengirim Pengajuan..."
                      : "Kirim Pengajuan Laporan"}
                  </Button>
                </div>
              </form>
            )}
          </div>
        ) : (
          <div className="mt-6 space-y-5 border-t border-[var(--vault-border)] pt-5">
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-[var(--radius-sm)] border border-[var(--vault-border)] bg-[var(--vault-bg)] p-4">
              <div>
                <p className="text-sm font-semibold text-[var(--vault-ink)]">
                  Legal-Ready PDF Dossier ({chronology.length} Kronologi •{" "}
                  {evidences.length} Bukti SHA-256)
                </p>
                <p className="mt-1 text-xs text-[var(--vault-muted)]">
                  Berisi ringkasan kronologi 5W1H siap baca penyidik, inventaris
                  sidik jari SHA-256, tautan verifikasi publik{" "}
                  <span className="font-mono">/verify</span>, dan disclaimer
                  hukum resmi.
                </p>
              </div>
              <Button
                variant="vault-primary"
                onClick={handleDownloadSelfKitPdf}
                disabled={isExportingPdf}
              >
                <ExportIcon className="h-4 w-4" strokeWidth={ICON_STROKE_WIDTH} />
                {isExportingPdf
                  ? "Menyusun PDF..."
                  : "Unduh Paket Lapor PDF"}
              </Button>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wide text-[var(--vault-ink)]">
                Checklist Persiapan Melapor ke Unit PPA Kepolisian
              </h3>
              <ul className="mt-3 space-y-2">
                {PPA_CHECKLIST.map((item, idx) => {
                  const checked = checkedPpa.includes(idx);
                  return (
                    <li key={item}>
                      <label className="flex cursor-pointer items-start gap-2.5 rounded-[var(--radius-sm)] border border-[var(--vault-border)] p-3 text-xs hover:bg-[var(--vault-bg)]">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() =>
                            setCheckedPpa((prev) =>
                              prev.includes(idx)
                                ? prev.filter((i) => i !== idx)
                                : [...prev, idx],
                            )
                          }
                          className="mt-0.5 h-4 w-4 accent-[var(--vault-primary)]"
                        />
                        <span
                          className={
                            checked
                              ? "text-[var(--vault-muted)] line-through"
                              : "text-[var(--vault-ink)]"
                          }
                        >
                          {item}
                        </span>
                      </label>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
