"use client";

import { useMemo, useState } from "react";
import { EvidenceCard } from "@/components/vault/EvidenceCard";
import { EvidenceDropzone } from "@/components/vault/EvidenceDropzone";
import { useVaultData } from "@/hooks/useVaultData";
import type { EvidenceCategory } from "@/types/vault";

const FILTER_CATEGORIES: ReadonlyArray<"Semua" | EvidenceCategory> = [
  "Semua",
  "KBGO",
  "Ancaman",
  "Verbal",
  "Fisik",
  "Finansial",
];

export default function VaultEvidencePage() {
  const { evidences, addEvidence, deleteEvidence } = useVaultData();
  const [selectedCategory, setSelectedCategory] = useState<
    "Semua" | EvidenceCategory
  >("Semua");
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  const filteredEvidences = useMemo(() => {
    if (selectedCategory === "Semua") return evidences;
    return evidences.filter((item) => item.category === selectedCategory);
  }, [evidences, selectedCategory]);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--vault-primary)]">
          Brankas Bukti Terenkripsi
        </p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[var(--vault-ink)]">
          Simpan &amp; Kelola Bukti Digital
        </h1>
        <p className="mt-1 text-sm text-[var(--vault-muted)]">
          Setiap file yang diunggah mendapat kode unik, sidik jari SHA-256
          asli, dan cap waktu UTC agar keutuhannya dapat diverifikasi kapan
          saja.
        </p>
      </div>

      <EvidenceDropzone
        onEvidenceSealed={async (payload) => {
          const created = await addEvidence(payload);
          setStatusNotice(
            `Bukti ${created.evidenceCode} berhasil disegel dengan SHA-256.`,
          );
        }}
      />

      {statusNotice && (
        <div
          role="status"
          aria-live="polite"
          className="rounded-[var(--radius-sm)] border border-[#BBF7D0] bg-[var(--vault-verified-soft)] px-4 py-3 text-sm text-[var(--vault-verified)]"
        >
          {statusNotice}
        </div>
      )}

      <section aria-label="Daftar bukti tersimpan" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div
            role="group"
            aria-label="Filter kategori bukti"
            className="flex flex-wrap items-center gap-2"
          >
            {FILTER_CATEGORIES.map((cat) => {
              const isActive = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setSelectedCategory(cat)}
                  className={`min-h-[38px] rounded-full px-3.5 text-xs font-medium transition-colors cursor-pointer ${
                    isActive
                      ? "bg-[var(--vault-primary)] text-white"
                      : "border border-[var(--vault-border)] bg-[var(--vault-surface)] text-[var(--vault-muted)] hover:bg-[var(--vault-bg)] hover:text-[var(--vault-ink)]"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <p className="text-xs text-[var(--vault-muted)]">
            {filteredEvidences.length} bukti ditampilkan
          </p>
        </div>

        {filteredEvidences.length > 0 ? (
          <div className="space-y-3">
            {filteredEvidences.map((item) => (
              <EvidenceCard
                key={item.id}
                evidence={item}
                onDelete={async (id) => {
                  await deleteEvidence(id);
                  setStatusNotice("Bukti telah dihapus secara permanen dari brankas.");
                }}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-[var(--radius-md)] border border-[var(--vault-border)] bg-[var(--vault-surface)] px-6 py-12 text-center">
            <p className="text-sm text-[var(--vault-muted)]">
              Ruang ini milik Anda dan terenkripsi penuh. Mulai simpan bukti
              pertama kapan pun Anda siap.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
