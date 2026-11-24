"use client";

import { useMemo, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { TimelineItem } from "@/components/vault/TimelineItem";
import { useVaultData } from "@/hooks/useVaultData";
import { AppIcons, ICON_STROKE_WIDTH } from "@/lib/icon-map";
import type { EvidenceCategory } from "@/types/vault";

const CATEGORIES: ReadonlyArray<EvidenceCategory> = [
  "KBGO",
  "Ancaman",
  "Verbal",
  "Fisik",
  "Finansial",
];

export default function VaultChronologyPage() {
  const { chronology, evidences, addChronologyEntry, deleteChronologyEntry } =
    useVaultData();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [incidentDate, setIncidentDate] = useState(() =>
    new Date().toISOString().slice(0, 16),
  );
  const [locationText, setLocationText] = useState("");
  const [perpetratorLabel, setPerpetratorLabel] = useState("");
  const [category, setCategory] = useState<EvidenceCategory>("KBGO");
  const [title, setTitle] = useState("");
  const [narrative, setNarrative] = useState("");
  const [linkedEvidenceId, setLinkedEvidenceId] = useState("");
  const [filterCategory, setFilterCategory] = useState<
    "Semua" | EvidenceCategory
  >("Semua");
  const [formError, setFormError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const PlusIcon = AppIcons.add;

  const filteredTimeline = useMemo(() => {
    if (filterCategory === "Semua") return chronology;
    return chronology.filter((item) => item.category === filterCategory);
  }, [chronology, filterCategory]);

  const handleNextStep = () => {
    setFormError(null);
    if (step === 1) {
      if (!incidentDate || !locationText.trim()) {
        setFormError("Mohon lengkapi waktu dan lokasi atau platform kejadian.");
        return;
      }
      setStep(2);
      return;
    }

    if (step === 2) {
      if (title.trim().length < 5 || narrative.trim().length < 15) {
        setFormError(
          "Mohon tuliskan ringkasan singkat (min. 5 karakter) dan kronologi kejadian (min. 15 karakter).",
        );
        return;
      }
      setStep(3);
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    if (!title.trim() || !narrative.trim() || !locationText.trim()) {
      setFormError("Pastikan data kejadian telah diisi sebelum menyimpan.");
      return;
    }

    await addChronologyEntry({
      incidentDate: new Date(incidentDate).toISOString(),
      locationText: locationText.trim(),
      perpetratorLabel: perpetratorLabel.trim() || undefined,
      category,
      title: title.trim(),
      narrative: narrative.trim(),
      linkedEvidenceId: linkedEvidenceId || undefined,
    });

    setLocationText("");
    setPerpetratorLabel("");
    setTitle("");
    setNarrative("");
    setLinkedEvidenceId("");
    setStep(1);
    setSavedNotice("Catatan kronologi berhasil ditambahkan ke lini masa.");
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--vault-primary)]">
          Smart Chronology Builder
        </p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[var(--vault-ink)]">
          Susun Kronologi Kejadian Secara Bertahap
        </h1>
        <p className="mt-1 text-sm text-[var(--vault-muted)]">
          Tulis perlahan sesuai kenyamanan Anda. Anda dapat menggunakan inisial
          dan menautkan bukti yang relevan.
        </p>
      </div>

      {/* Formulir Bertahap */}
      <form
        onSubmit={handleSubmit}
        className="rounded-[var(--radius-md)] border border-[var(--vault-border)] bg-[var(--vault-surface)] p-5 shadow-[var(--shadow-subtle)]"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--vault-border)] pb-4">
          <div className="flex items-center gap-2 text-xs font-medium">
            {([1, 2, 3] as const).map((stepNum) => (
              <span
                key={stepNum}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 ${
                  step === stepNum
                    ? "bg-[var(--vault-primary)] text-white"
                    : step > stepNum
                      ? "bg-[var(--vault-primary-soft)] text-[var(--vault-primary)]"
                      : "bg-[var(--vault-bg)] text-[var(--vault-muted)]"
                }`}
              >
                <span className="font-mono">{stepNum}.</span>
                <span>
                  {stepNum === 1
                    ? "Waktu & Tempat"
                    : stepNum === 2
                      ? "Apa yang Terjadi"
                      : "Tautkan Bukti"}
                </span>
              </span>
            ))}
          </div>
        </div>

        <div className="mt-5 space-y-4">
          {step === 1 && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="chr-date"
                  className="block text-xs font-medium text-[var(--vault-ink)]"
                >
                  Kapan kejadian berlangsung?
                </label>
                <input
                  id="chr-date"
                  type="datetime-local"
                  value={incidentDate}
                  onChange={(event) => setIncidentDate(event.target.value)}
                  className="mt-1.5 min-h-[42px] w-full rounded-[var(--radius-sm)] border border-[var(--vault-border)] bg-[var(--vault-surface)] px-3 text-sm text-[var(--vault-ink)]"
                />
              </div>

              <div>
                <label
                  htmlFor="chr-location"
                  className="block text-xs font-medium text-[var(--vault-ink)]"
                >
                  Di mana terjadi? (Lokasi fisik atau platform digital)
                </label>
                <input
                  id="chr-location"
                  type="text"
                  value={locationText}
                  onChange={(event) => setLocationText(event.target.value)}
                  placeholder="Contoh: Pesan WhatsApp / Area parkir kantor"
                  className="mt-1.5 min-h-[42px] w-full rounded-[var(--radius-sm)] border border-[var(--vault-border)] bg-[var(--vault-surface)] px-3 text-sm text-[var(--vault-ink)]"
                />
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="chr-perpetrator"
                  className="block text-xs font-medium text-[var(--vault-ink)]"
                >
                  Siapa pihak terkait? (Opsional — boleh menggunakan inisial)
                </label>
                <input
                  id="chr-perpetrator"
                  type="text"
                  value={perpetratorLabel}
                  onChange={(event) => setPerpetratorLabel(event.target.value)}
                  placeholder="Contoh: Inisial A (Rekan kerja) atau akun @anonim"
                  className="mt-1.5 min-h-[42px] w-full rounded-[var(--radius-sm)] border border-[var(--vault-border)] bg-[var(--vault-surface)] px-3 text-sm text-[var(--vault-ink)]"
                />
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
                <div className="sm:col-span-4">
                  <label
                    htmlFor="chr-category"
                    className="block text-xs font-medium text-[var(--vault-ink)]"
                  >
                    Kategori Kejadian
                  </label>
                  <select
                    id="chr-category"
                    value={category}
                    onChange={(event) =>
                      setCategory(event.target.value as EvidenceCategory)
                    }
                    className="mt-1.5 min-h-[42px] w-full rounded-[var(--radius-sm)] border border-[var(--vault-border)] bg-[var(--vault-surface)] px-3 text-sm text-[var(--vault-ink)]"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-8">
                  <label
                    htmlFor="chr-title"
                    className="block text-xs font-medium text-[var(--vault-ink)]"
                  >
                    Judul Singkat Kejadian
                  </label>
                  <input
                    id="chr-title"
                    type="text"
                    value={title}
                    onChange={(event) => setTitle(event.target.value)}
                    placeholder="Contoh: Pesan ancaman penyebaran data pribadi"
                    className="mt-1.5 min-h-[42px] w-full rounded-[var(--radius-sm)] border border-[var(--vault-border)] bg-[var(--vault-surface)] px-3 text-sm text-[var(--vault-ink)]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="chr-narrative"
                  className="block text-xs font-medium text-[var(--vault-ink)]"
                >
                  Apa yang terjadi? (Tulis sesuai urutan yang Anda ingat)
                </label>
                <textarea
                  id="chr-narrative"
                  rows={4}
                  value={narrative}
                  onChange={(event) => setNarrative(event.target.value)}
                  placeholder="Ceritakan fakta kejadian secara runtut tanpa tekanan..."
                  className="mt-1.5 w-full rounded-[var(--radius-sm)] border border-[var(--vault-border)] bg-[var(--vault-surface)] p-3 text-sm leading-relaxed text-[var(--vault-ink)]"
                />
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <div>
                <label
                  htmlFor="chr-evidence"
                  className="block text-xs font-medium text-[var(--vault-ink)]"
                >
                  Lampirkan Bukti Terkait dari Brankas (Opsional)
                </label>
                <select
                  id="chr-evidence"
                  value={linkedEvidenceId}
                  onChange={(event) => setLinkedEvidenceId(event.target.value)}
                  className="mt-1.5 min-h-[42px] w-full rounded-[var(--radius-sm)] border border-[var(--vault-border)] bg-[var(--vault-surface)] px-3 text-sm text-[var(--vault-ink)]"
                >
                  <option value="">Tidak ada lampiran bukti</option>
                  {evidences.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.evidenceCode} — {item.originalFilename} ({item.category})
                    </option>
                  ))}
                </select>
              </div>

              <div className="rounded-[var(--radius-sm)] border border-[var(--vault-border)] bg-[var(--vault-bg)] p-4 text-xs text-[var(--vault-muted)]">
                <p className="font-semibold text-[var(--vault-ink)]">
                  Ringkasan sebelum disimpan:
                </p>
                <p className="mt-1">
                  <strong>{title}</strong> • {category} • {locationText}
                </p>
                <p className="mt-1 line-clamp-2">{narrative}</p>
              </div>
            </div>
          )}

          {formError && (
            <p
              role="alert"
              className="rounded-[var(--radius-sm)] border border-[#FECACA] bg-[var(--vault-danger-soft)] px-3 py-2 text-xs text-[var(--vault-danger)]"
            >
              {formError}
            </p>
          )}

          <div className="flex items-center justify-between pt-2">
            <div>
              {step > 1 && (
                <Button
                  variant="vault-outline"
                  onClick={() => setStep((prev) => (prev === 3 ? 2 : 1))}
                >
                  Kembali
                </Button>
              )}
            </div>

            {step < 3 ? (
              <Button variant="vault-primary" onClick={handleNextStep}>
                Lanjut Tahap {step + 1}
              </Button>
            ) : (
              <Button type="submit" variant="vault-primary">
                <PlusIcon className="h-4 w-4" strokeWidth={ICON_STROKE_WIDTH} />
                Simpan ke Timeline
              </Button>
            )}
          </div>
        </div>
      </form>

      {savedNotice && (
        <div
          role="status"
          aria-live="polite"
          className="rounded-[var(--radius-sm)] border border-[#BBF7D0] bg-[var(--vault-verified-soft)] px-4 py-3 text-sm text-[var(--vault-verified)]"
        >
          {savedNotice}
        </div>
      )}

      {/* Timeline Kronologis */}
      <section aria-label="Timeline kronologi" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base font-semibold text-[var(--vault-ink)]">
            Lini Masa Kronologis ({filteredTimeline.length})
          </h2>

          <div className="flex flex-wrap items-center gap-1.5">
            {(["Semua", ...CATEGORIES] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                aria-pressed={filterCategory === cat}
                onClick={() => setFilterCategory(cat)}
                className={`min-h-[36px] rounded-full px-3 text-xs font-medium transition-colors cursor-pointer ${
                  filterCategory === cat
                    ? "bg-[var(--vault-primary)] text-white"
                    : "border border-[var(--vault-border)] bg-[var(--vault-surface)] text-[var(--vault-muted)] hover:bg-[var(--vault-bg)]"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {filteredTimeline.length > 0 ? (
          <ol className="mt-4">
            {filteredTimeline.map((entry) => (
              <TimelineItem
                key={entry.id}
                entry={entry}
                linkedEvidence={evidences.find(
                  (ev) => ev.id === entry.linkedEvidenceId,
                )}
                onDelete={(id) => deleteChronologyEntry(id)}
              />
            ))}
          </ol>
        ) : (
          <div className="rounded-[var(--radius-md)] border border-[var(--vault-border)] bg-[var(--vault-surface)] px-6 py-10 text-center">
            <p className="text-sm text-[var(--vault-muted)]">
              Belum ada catatan kronologi pada kategori ini.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
