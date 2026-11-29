"use client";

import { useMemo, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { useVaultData } from "@/hooks/useVaultData";
import { AppIcons, ICON_STROKE_WIDTH } from "@/lib/icon-map";
import type { SupportOrganization, SupportServiceType } from "@/types/vault";

const SERVICE_TYPES: ReadonlyArray<"Semua" | SupportServiceType> = [
  "Semua",
  "Darurat",
  "Bantuan Hukum",
  "KBGO",
  "Psikologis",
  "Rumah Aman",
];

const REPORT_CHECKLIST = [
  "Amankan seluruh tangkapan layar percakapan, profil pelaku, dan tautan URL ke Brankas Bukti.",
  "Catat urutan tanggal, waktu, dan lokasi kejadian pada menu Kronologi.",
  "Ekspor Berkas PDF Siap Lapor dan simpan salinan file asli di lokasi aman.",
  "Siapkan kontak orang tepercaya yang dapat mendampingi saat menghubungi layanan bantuan.",
];

export default function VaultSupportPage() {
  const router = useRouter();
  const { supportOrgs, evidences, createHandoff } = useVaultData();

  const [selectedProvince, setSelectedProvince] = useState("Semua");
  const [selectedService, setSelectedService] = useState<
    "Semua" | SupportServiceType
  >("Semua");
  const [checkedSteps, setCheckedSteps] = useState<number[]>([]);

  // State modal pengajuan pendampingan aman (Consent-Based Handoff)
  const [targetOrg, setTargetOrg] = useState<SupportOrganization | null>(null);
  const [selectedEvidenceIds, setSelectedEvidenceIds] = useState<string[]>([]);
  const [includeChronology, setIncludeChronology] = useState(true);
  const [survivorNote, setSurvivorNote] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const VerifiedIcon = AppIcons.verified;
  const PhoneIcon = AppIcons.phone;
  const LocationIcon = AppIcons.location;
  const ClockIcon = AppIcons.cookTime;
  const HandshakeIcon = AppIcons.handshake;

  const provinces = useMemo(() => {
    const unique = Array.from(new Set(supportOrgs.map((org) => org.province)));
    return ["Semua", ...unique];
  }, [supportOrgs]);

  const filteredOrgs = useMemo(() => {
    return supportOrgs.filter((org) => {
      const matchesProvince =
        selectedProvince === "Semua" || org.province === selectedProvince;
      const matchesService =
        selectedService === "Semua" || org.serviceType === selectedService;
      return matchesProvince && matchesService;
    });
  }, [supportOrgs, selectedProvince, selectedService]);

  const toggleChecklist = (index: number) => {
    setCheckedSteps((prev) =>
      prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index],
    );
  };

  const openHandoffModal = (org: SupportOrganization) => {
    setTargetOrg(org);
    setSelectedEvidenceIds(evidences.map((ev) => ev.id));
    setIncludeChronology(true);
    setSurvivorNote("");
  };

  const toggleEvidenceSelection = (id: string) => {
    setSelectedEvidenceIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handleSubmitHandoff = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!targetOrg) return;

    setIsSubmitting(true);
    try {
      await createHandoff({
        partnerOrgId: targetOrg.id,
        sharedEvidenceIds: selectedEvidenceIds,
        includeChronology,
        survivorNote:
          survivorNote.trim() ||
          "Mohon bantuan pendampingan dan konsultasi awal terkait bukti yang dibagikan.",
      });
      setTargetOrg(null);
      router.replace("/vault/cases");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--vault-primary)]">
          Legal &amp; Support Router
        </p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[var(--vault-ink)]">
          Direktori Layanan Bantuan Terverifikasi
        </h1>
        <p className="mt-1 text-sm text-[var(--vault-muted)]">
          Temukan lembaga resmi di Indonesia dan ajukan pendampingan berbasis
          persetujuan (<em>consent-based</em>). Anda menentukan bukti mana yang
          dibagikan dan dapat mencabut akses kapan saja.
        </p>
      </div>

      {/* Filter Provinsi & Jenis Layanan */}
      <div className="grid grid-cols-1 gap-4 rounded-[var(--radius-md)] border border-[var(--vault-border)] bg-[var(--vault-surface)] p-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="support-province"
            className="block text-xs font-medium text-[var(--vault-ink)]"
          >
            Wilayah / Provinsi
          </label>
          <select
            id="support-province"
            value={selectedProvince}
            onChange={(event) => setSelectedProvince(event.target.value)}
            className="mt-1.5 min-h-[42px] w-full rounded-[var(--radius-sm)] border border-[var(--vault-border)] bg-[var(--vault-surface)] px-3 text-sm text-[var(--vault-ink)]"
          >
            {provinces.map((prov) => (
              <option key={prov} value={prov}>
                {prov}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="support-service"
            className="block text-xs font-medium text-[var(--vault-ink)]"
          >
            Jenis Layanan
          </label>
          <select
            id="support-service"
            value={selectedService}
            onChange={(event) =>
              setSelectedService(
                event.target.value as "Semua" | SupportServiceType,
              )
            }
            className="mt-1.5 min-h-[42px] w-full rounded-[var(--radius-sm)] border border-[var(--vault-border)] bg-[var(--vault-surface)] px-3 text-sm text-[var(--vault-ink)]"
          >
            {SERVICE_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Daftar Lembaga */}
      <section aria-label="Daftar lembaga bantuan" className="space-y-3">
        {filteredOrgs.length > 0 ? (
          filteredOrgs.map((org) => (
            <article
              key={org.id}
              className="rounded-[var(--radius-md)] border border-[var(--vault-border)] bg-[var(--vault-surface)] p-5 shadow-[var(--shadow-subtle)]"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone="vault-primary">{org.serviceType}</Badge>
                    {org.isVerified && (
                      <Badge tone="vault-verified">
                        <VerifiedIcon
                          className="h-3 w-3"
                          strokeWidth={ICON_STROKE_WIDTH}
                        />
                        Terverifikasi
                      </Badge>
                    )}
                  </div>
                  <h2 className="mt-2 text-base font-semibold text-[var(--vault-ink)]">
                    {org.organizationName}
                  </h2>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <a
                    href={org.contactUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[40px] items-center rounded-[var(--radius-sm)] border border-[var(--vault-border)] bg-[var(--vault-bg)] px-3.5 text-xs font-medium text-[var(--vault-ink)] hover:border-[var(--vault-primary)]"
                  >
                    Situs Resmi
                  </a>
                  <Button
                    variant="vault-primary"
                    size="sm"
                    onClick={() => openHandoffModal(org)}
                    className="min-h-[40px]"
                  >
                    <HandshakeIcon
                      className="h-3.5 w-3.5"
                      strokeWidth={ICON_STROKE_WIDTH}
                    />
                    Ajukan Pendampingan Aman
                  </Button>
                </div>
              </div>

              <p className="mt-2 text-sm leading-relaxed text-[var(--vault-muted)]">
                {org.description}
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[var(--vault-border)] pt-3 text-xs text-[var(--vault-muted)]">
                <span className="inline-flex items-center gap-1.5 font-medium text-[var(--vault-ink)]">
                  <PhoneIcon
                    className="h-3.5 w-3.5 text-[var(--vault-primary)]"
                    strokeWidth={ICON_STROKE_WIDTH}
                  />
                  {org.contactPhone}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <LocationIcon
                    className="h-3.5 w-3.5"
                    strokeWidth={ICON_STROKE_WIDTH}
                  />
                  {org.city}, {org.province}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <ClockIcon
                    className="h-3.5 w-3.5"
                    strokeWidth={ICON_STROKE_WIDTH}
                  />
                  {org.operatingHours}
                </span>
              </div>
            </article>
          ))
        ) : (
          <div className="rounded-[var(--radius-md)] border border-[var(--vault-border)] bg-[var(--vault-surface)] p-8 text-center text-sm text-[var(--vault-muted)]">
            Belum ada layanan untuk kombinasi filter ini.
          </div>
        )}
      </section>

      {/* Checklist Persiapan Sebelum Melapor (FR-08.3) */}
      <section className="rounded-[var(--radius-md)] border border-[var(--vault-border)] bg-[var(--vault-surface)] p-5">
        <h2 className="text-base font-semibold text-[var(--vault-ink)]">
          Checklist Persiapan Sebelum Melapor
        </h2>
        <p className="mt-1 text-xs text-[var(--vault-muted)]">
          Tandai langkah yang sudah siap (tersimpan sementara di memori sesi
          ini saja).
        </p>

        <ul className="mt-4 space-y-2.5">
          {REPORT_CHECKLIST.map((item, index) => {
            const isChecked = checkedSteps.includes(index);
            return (
              <li key={item}>
                <label className="flex cursor-pointer items-start gap-3 rounded-[var(--radius-sm)] border border-[var(--vault-border)] p-3 text-sm hover:bg-[var(--vault-bg)]">
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => toggleChecklist(index)}
                    className="mt-0.5 h-4 w-4 accent-[var(--vault-primary)]"
                  />
                  <span
                    className={
                      isChecked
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
      </section>

      {/* Modal Consent-Based Handoff */}
      <Modal
        isOpen={targetOrg !== null}
        onClose={() => setTargetOrg(null)}
        title={`Ajukan Pendampingan ke ${targetOrg?.organizationName ?? ""}`}
        description="Hanya bukti yang Anda centang di bawah ini yang dapat diakses oleh staf lembaga ini. Anda bisa mencabut akses kapan saja."
      >
        <form onSubmit={handleSubmitHandoff} className="space-y-4">
          <div>
            <p className="text-xs font-semibold text-[var(--vault-ink)]">
              Pilih Bukti yang Diizinkan ({selectedEvidenceIds.length}/
              {evidences.length})
            </p>
            <div className="mt-2 max-h-40 space-y-1.5 overflow-y-auto pr-1">
              {evidences.length > 0 ? (
                evidences.map((ev) => (
                  <label
                    key={ev.id}
                    className="flex cursor-pointer items-start gap-2 rounded-[var(--radius-sm)] border border-[var(--vault-border)] p-2 text-xs hover:bg-[var(--vault-bg)]"
                  >
                    <input
                      type="checkbox"
                      checked={selectedEvidenceIds.includes(ev.id)}
                      onChange={() => toggleEvidenceSelection(ev.id)}
                      className="mt-0.5 h-4 w-4 accent-[var(--vault-primary)]"
                    />
                    <span className="min-w-0">
                      <strong className="block truncate text-[var(--vault-ink)]">
                        {ev.evidenceCode} — {ev.originalFilename}
                      </strong>
                      <span className="text-[var(--vault-muted)]">
                        Kategori: {ev.category}
                      </span>
                    </span>
                  </label>
                ))
              ) : (
                <p className="text-xs text-[var(--vault-muted)]">
                  Belum ada bukti tersimpan. Anda tetap bisa mengajukan
                  konsultasi awal.
                </p>
              )}
            </div>
          </div>

          <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-[var(--vault-ink)]">
            <input
              type="checkbox"
              checked={includeChronology}
              onChange={(event) => setIncludeChronology(event.target.checked)}
              className="h-4 w-4 accent-[var(--vault-primary)]"
            />
            Sertakan ringkasan kronologi kejadian
          </label>

          <div>
            <label
              htmlFor="handoff-note"
              className="block text-xs font-medium text-[var(--vault-ink)]"
            >
              Catatan untuk Pendamping (Opsional)
            </label>
            <textarea
              id="handoff-note"
              rows={3}
              value={survivorNote}
              onChange={(event) => setSurvivorNote(event.target.value)}
              placeholder="Misal: Saya membutuhkan konsultasi hukum awal secara daring terlebih dahulu..."
              className="mt-1.5 w-full rounded-[var(--radius-sm)] border border-[var(--vault-border)] bg-[var(--vault-surface)] p-2.5 text-xs text-[var(--vault-ink)]"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-1">
            <Button
              variant="vault-outline"
              onClick={() => setTargetOrg(null)}
            >
              Batal
            </Button>
            <Button
              type="submit"
              variant="vault-primary"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Mengirim..." : "Kirim Pengajuan Aman"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
