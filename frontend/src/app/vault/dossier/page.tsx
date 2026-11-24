"use client";

import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useVaultAuth } from "@/hooks/useVaultAuth";
import { useVaultData } from "@/hooks/useVaultData";
import { apiDownloadBlob } from "@/lib/api-client";
import { formatUtcTimestamp, truncateHash } from "@/lib/crypto-client";
import { AppIcons, ICON_STROKE_WIDTH } from "@/lib/icon-map";

export default function VaultDossierPage() {
  const { session } = useVaultAuth();
  const { chronology, evidences } = useVaultData();

  const [selectedChronologyIds, setSelectedChronologyIds] = useState<string[]>(
    () => chronology.map((item) => item.id),
  );
  const [selectedEvidenceIds, setSelectedEvidenceIds] = useState<string[]>(() =>
    evidences.map((item) => item.id),
  );
  const [anonymousMode, setAnonymousMode] = useState(true);
  const [isExporting, setIsExporting] = useState(false);

  const ExportIcon = AppIcons.exportPdf;
  const WarningIcon = AppIcons.warning;

  const includedChronology = useMemo(
    () =>
      chronology
        .filter((item) => selectedChronologyIds.includes(item.id))
        .sort(
          (a, b) =>
            new Date(a.incidentDate).getTime() -
            new Date(b.incidentDate).getTime(),
        ),
    [chronology, selectedChronologyIds],
  );

  const includedEvidences = useMemo(
    () => evidences.filter((item) => selectedEvidenceIds.includes(item.id)),
    [evidences, selectedEvidenceIds],
  );

  const toggleId = (
    id: string,
    list: string[],
    setter: (next: string[]) => void,
  ) => {
    setter(
      list.includes(id) ? list.filter((item) => item !== id) : [...list, id],
    );
  };

  const handleExportPdf = async () => {
    setIsExporting(true);
    try {
      const pdfBlob = await apiDownloadBlob("/dossier/export", {
        method: "POST",
        body: JSON.stringify({
          chronology_ids: selectedChronologyIds,
          evidence_ids: selectedEvidenceIds,
          anonymous_mode: anonymousMode,
        }),
      });
      const url = URL.createObjectURL(pdfBlob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `SamarSafe_Dossier_${new Date().toISOString().slice(0, 10)}.pdf`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
    } catch {
      // Fallback mulus ke print-to-PDF browser bila backend lokal belum aktif
      if (typeof window !== "undefined") {
        window.print();
      }
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 print:hidden">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--vault-primary)]">
            Legal-Ready PDF Dossier
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[var(--vault-ink)]">
            Susun &amp; Ekspor Berkas Siap Lapor
          </h1>
          <p className="mt-1 text-sm text-[var(--vault-muted)]">
            Pilih entri kronologi dan inventaris bukti SHA-256 yang ingin
            disertakan dalam dokumen laporan resmi.
          </p>
        </div>

        <Button
          variant="vault-primary"
          onClick={handleExportPdf}
          disabled={
            isExporting ||
            (includedChronology.length === 0 && includedEvidences.length === 0)
          }
        >
          <ExportIcon className="h-4 w-4" strokeWidth={ICON_STROKE_WIDTH} />
          {isExporting ? "Menyusun PDF..." : "Ekspor / Simpan PDF"}
        </Button>
      </div>

      {/* Pengaturan Seleksi (Disembunyikan saat print) */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 print:hidden">
        <div className="rounded-[var(--radius-md)] border border-[var(--vault-border)] bg-[var(--vault-surface)] p-5">
          <h2 className="text-sm font-semibold text-[var(--vault-ink)]">
            Pilih Catatan Kronologi ({includedChronology.length}/
            {chronology.length})
          </h2>
          <div className="mt-3 space-y-2">
            {chronology.map((item) => (
              <label
                key={item.id}
                className="flex cursor-pointer items-start gap-2.5 rounded-[var(--radius-sm)] border border-[var(--vault-border)] p-2.5 text-xs hover:bg-[var(--vault-bg)]"
              >
                <input
                  type="checkbox"
                  checked={selectedChronologyIds.includes(item.id)}
                  onChange={() =>
                    toggleId(
                      item.id,
                      selectedChronologyIds,
                      setSelectedChronologyIds,
                    )
                  }
                  className="mt-0.5 h-4 w-4 accent-[var(--vault-primary)]"
                />
                <span className="min-w-0">
                  <strong className="block text-[var(--vault-ink)]">
                    {item.title}
                  </strong>
                  <span className="font-mono text-[var(--vault-muted)]">
                    {formatUtcTimestamp(item.incidentDate)}
                  </span>
                </span>
              </label>
            ))}
          </div>
        </div>

        <div className="rounded-[var(--radius-md)] border border-[var(--vault-border)] bg-[var(--vault-surface)] p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[var(--vault-ink)]">
              Pilih Inventaris Bukti ({includedEvidences.length}/
              {evidences.length})
            </h2>
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-[var(--vault-ink)]">
              <input
                type="checkbox"
                checked={anonymousMode}
                onChange={(event) => setAnonymousMode(event.target.checked)}
                className="h-4 w-4 accent-[var(--vault-primary)]"
              />
              Mode Anonim
            </label>
          </div>

          <div className="mt-3 space-y-2">
            {evidences.map((item) => (
              <label
                key={item.id}
                className="flex cursor-pointer items-start gap-2.5 rounded-[var(--radius-sm)] border border-[var(--vault-border)] p-2.5 text-xs hover:bg-[var(--vault-bg)]"
              >
                <input
                  type="checkbox"
                  checked={selectedEvidenceIds.includes(item.id)}
                  onChange={() =>
                    toggleId(
                      item.id,
                      selectedEvidenceIds,
                      setSelectedEvidenceIds,
                    )
                  }
                  className="mt-0.5 h-4 w-4 accent-[var(--vault-primary)]"
                />
                <span className="min-w-0">
                  <strong className="block truncate text-[var(--vault-ink)]">
                    {item.evidenceCode} — {item.originalFilename}
                  </strong>
                  <span className="font-mono text-[var(--vault-muted)]">
                    SHA-256: {truncateHash(item.sha256Hash, 12, 6)}
                  </span>
                </span>
              </label>
            ))}
          </div>
        </div>
      </div>

      {/* Pratinjau Dokumen PDF Legal-Ready */}
      <section
        aria-label="Pratinjau dokumen dossier"
        className="rounded-[var(--radius-md)] border border-[var(--vault-border)] bg-[var(--vault-surface)] p-6 shadow-[var(--shadow-card)] sm:p-8"
      >
        <div className="border-b border-[var(--vault-border)] pb-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Badge tone="vault-primary">PRELIMINARY EVIDENCE DOSSIER</Badge>
            <span className="font-mono text-xs text-[var(--vault-muted)]">
              Dibuat: {formatUtcTimestamp(new Date().toISOString())}
            </span>
          </div>
          <h2 className="mt-3 text-xl font-semibold text-[var(--vault-ink)]">
            Berkas Kronologi &amp; Inventaris Bukti Digital SamarSafe
          </h2>
          <p className="mt-1 text-sm text-[var(--vault-muted)]">
            Identitas Pelapor:{" "}
            <strong className="text-[var(--vault-ink)]">
              {anonymousMode
                ? "Anonim (Identitas Dirahasiakan)"
                : (session.alias ?? "Pengguna Anonim")}
            </strong>
          </p>
        </div>

        {/* Tabel Kronologi */}
        <div className="mt-6">
          <h3 className="text-sm font-semibold uppercase tracking-wide text-[var(--vault-ink)]">
            1. Ringkasan Kronologi Kejadian
          </h3>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--vault-border)] bg-[var(--vault-bg)] text-[var(--vault-muted)]">
                  <th className="p-2.5 font-semibold">Waktu (UTC)</th>
                  <th className="p-2.5 font-semibold">Kategori &amp; Lokasi</th>
                  <th className="p-2.5 font-semibold">Uraian Kejadian</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--vault-border)]">
                {includedChronology.map((entry) => (
                  <tr key={entry.id}>
                    <td className="whitespace-nowrap p-2.5 align-top font-mono text-[var(--vault-ink)]">
                      {formatUtcTimestamp(entry.incidentDate)}
                    </td>
                    <td className="p-2.5 align-top">
                      <span className="font-semibold text-[var(--vault-ink)]">
                        {entry.category}
                      </span>
                      <span className="block text-[var(--vault-muted)]">
                        {entry.locationText}
                      </span>
                    </td>
                    <td className="p-2.5 align-top text-[var(--vault-ink)]">
                      <p className="font-semibold">{entry.title}</p>
                      <p className="mt-1 leading-relaxed text-[var(--vault-muted)]">
                        {entry.narrative}
                      </p>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Tabel Inventaris Bukti SHA-256 */}
        <div className="mt-8">
          <h3 className="text-sm font-semibold uppercase tracking-wide text-[var(--vault-ink)]">
            2. Inventaris Bukti &amp; Sidik Jari Kriptografi (SHA-256)
          </h3>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--vault-border)] bg-[var(--vault-bg)] text-[var(--vault-muted)]">
                  <th className="p-2.5 font-semibold">Kode Bukti</th>
                  <th className="p-2.5 font-semibold">Nama File</th>
                  <th className="p-2.5 font-semibold">UTC Timestamp</th>
                  <th className="p-2.5 font-semibold">SHA-256 Hash</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--vault-border)]">
                {includedEvidences.map((ev) => (
                  <tr key={ev.id}>
                    <td className="whitespace-nowrap p-2.5 align-top font-mono font-semibold text-[var(--vault-primary)]">
                      {ev.evidenceCode}
                    </td>
                    <td className="p-2.5 align-top text-[var(--vault-ink)]">
                      {ev.originalFilename}
                    </td>
                    <td className="whitespace-nowrap p-2.5 align-top font-mono text-[var(--vault-muted)]">
                      {formatUtcTimestamp(ev.sealedAtUtc)}
                    </td>
                    <td className="p-2.5 align-top font-mono text-[11px] break-all text-[var(--vault-ink)]">
                      {ev.sha256Hash}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Disclaimer Hukum FR-07.2 */}
        <div className="mt-8 rounded-[var(--radius-sm)] border border-[#FDE68A] bg-[var(--vault-warning-soft)] p-4 text-xs leading-relaxed text-[var(--vault-warning)]">
          <p className="flex items-center gap-1.5 font-semibold">
            <WarningIcon className="h-4 w-4" strokeWidth={ICON_STROKE_WIDTH} />
            Disclaimer Hukum
          </p>
          <p className="mt-1">
            Dokumen ini merupakan arsip pendamping awal (<em>preliminary evidence
            log</em>) untuk membantu proses pelaporan ke pendamping hukum, LBH,
            UPTD PPA, atau aparat penegak hukum, dan bukan pengganti pemeriksaan
            forensik digital resmi kepolisian. Keutuhan salinan file dapat diuji
            secara independen melalui halaman publik{" "}
            <span className="font-mono font-semibold">/verify</span>.
          </p>
        </div>
      </section>
    </div>
  );
}
