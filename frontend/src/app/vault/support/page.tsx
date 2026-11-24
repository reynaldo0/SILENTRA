"use client";

import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { AppIcons, ICON_STROKE_WIDTH } from "@/lib/icon-map";
import { MOCK_SUPPORT_DIRECTORY } from "@/lib/mock-data";
import type { SupportServiceType } from "@/types/vault";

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
  const [selectedProvince, setSelectedProvince] = useState("Semua");
  const [selectedService, setSelectedService] = useState<
    "Semua" | SupportServiceType
  >("Semua");
  const [checkedSteps, setCheckedSteps] = useState<number[]>([]);

  const VerifiedIcon = AppIcons.verified;
  const PhoneIcon = AppIcons.phone;
  const LocationIcon = AppIcons.location;
  const ClockIcon = AppIcons.cookTime;

  const provinces = useMemo(() => {
    const unique = Array.from(
      new Set(MOCK_SUPPORT_DIRECTORY.map((org) => org.province)),
    );
    return ["Semua", ...unique];
  }, []);

  const filteredOrgs = useMemo(() => {
    return MOCK_SUPPORT_DIRECTORY.filter((org) => {
      const matchesProvince =
        selectedProvince === "Semua" || org.province === selectedProvince;
      const matchesService =
        selectedService === "Semua" || org.serviceType === selectedService;
      return matchesProvince && matchesService;
    });
  }, [selectedProvince, selectedService]);

  const toggleChecklist = (index: number) => {
    setCheckedSteps((prev) =>
      prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index],
    );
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
          Temukan lembaga bantuan hukum, layanan psikologis, dan kanal aduan
          KBGO resmi di Indonesia.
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

                <a
                  href={org.contactUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[40px] items-center rounded-[var(--radius-sm)] border border-[var(--vault-border)] bg-[var(--vault-bg)] px-3.5 text-xs font-semibold text-[var(--vault-primary)] hover:border-[var(--vault-primary)]"
                >
                  Kunjungi Situs Resmi
                </a>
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
            Belum ada layanan untuk kombinasi filter ini. Pilih wilayah
            &ldquo;Nasional&rdquo; atau &ldquo;Semua&rdquo; untuk melihat kanal
            darurat 24 jam.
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
    </div>
  );
}
