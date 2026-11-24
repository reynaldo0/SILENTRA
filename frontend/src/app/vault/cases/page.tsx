"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useVaultData } from "@/hooks/useVaultData";
import { formatUtcTimestamp } from "@/lib/crypto-client";
import { AppIcons, ICON_STROKE_WIDTH } from "@/lib/icon-map";
import type { CaseStatus } from "@/types/vault";

const PROGRESS_STEPS: ReadonlyArray<{ key: CaseStatus; label: string }> = [
  { key: "SUBMITTED", label: "Diajukan" },
  { key: "IN_REVIEW", label: "Ditinjau" },
  { key: "COUNSELING", label: "Pendampingan" },
  { key: "LEGAL_ACTION", label: "Proses Hukum" },
  { key: "CLOSED", label: "Selesai" },
];

const STATUS_INDEX: Record<CaseStatus, number> = {
  SUBMITTED: 0,
  IN_REVIEW: 1,
  COUNSELING: 2,
  LEGAL_ACTION: 3,
  CLOSED: 4,
  REVOKED_BY_USER: -1,
};

export default function VaultCasesPage() {
  const { handoffs, evidences, sendHandoffNote, revokeHandoff } = useVaultData();
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);

  const ReportIcon = AppIcons.reportCenter;
  const SendIcon = AppIcons.send;
  const RevokeIcon = AppIcons.revoke;
  const MessageIcon = AppIcons.message;

  const handleSendNote = async (
    event: FormEvent<HTMLFormElement>,
    handoffId: string,
  ) => {
    event.preventDefault();
    const text = (drafts[handoffId] ?? "").trim();
    if (!text) return;

    setBusyId(handoffId);
    try {
      await sendHandoffNote(handoffId, text);
      setDrafts((prev) => ({ ...prev, [handoffId]: "" }));
    } finally {
      setBusyId(null);
    }
  };

  const handleRevoke = async (handoffId: string) => {
    setBusyId(handoffId);
    try {
      await revokeHandoff(handoffId);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--vault-primary)]">
            Tiket &amp; Tindak Lanjut Pendampingan
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[var(--vault-ink)]">
            Pelacakan Status Laporan &amp; Kontrol Akses
          </h1>
          <p className="mt-1 text-sm text-[var(--vault-muted)]">
            Pantau perkembangan setiap tiket laporan secara real-time, bertukar
            pesan aman dengan staf pendamping, atau cabut izin akses lembaga
            kapan saja.
          </p>
        </div>

        <Link
          href="/vault/report"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-[var(--radius-sm)] bg-[var(--vault-primary)] px-4 text-sm font-medium text-white hover:bg-[var(--vault-primary-hover)]"
        >
          <ReportIcon className="h-4 w-4" strokeWidth={ICON_STROKE_WIDTH} />
          Buat Pengajuan Laporan
        </Link>
      </div>

      {handoffs.length > 0 ? (
        <div className="space-y-5">
          {handoffs.map((item) => {
            const currentIdx = STATUS_INDEX[item.status];
            const isRevoked = item.status === "REVOKED_BY_USER";
            const sharedFiles = evidences.filter((ev) =>
              item.sharedEvidenceIds.includes(ev.id),
            );

            return (
              <article
                key={item.id}
                className="rounded-[var(--radius-md)] border border-[var(--vault-border)] bg-[var(--vault-surface)] p-5 shadow-[var(--shadow-subtle)]"
              >
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--vault-border)] pb-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-[var(--vault-primary)]">
                        {item.caseCode}
                      </span>
                      <Badge
                        tone={
                          isRevoked
                            ? "vault-danger"
                            : item.status === "CLOSED"
                              ? "neutral"
                              : "vault-primary"
                        }
                      >
                        {item.status}
                      </Badge>
                    </div>
                    <h2 className="mt-1.5 text-base font-semibold text-[var(--vault-ink)]">
                      {item.partnerOrgName}
                    </h2>
                    <p className="mt-1 font-mono text-xs text-[var(--vault-muted)]">
                      Diajukan: {formatUtcTimestamp(item.createdAt)} •{" "}
                      {item.sharedEvidenceIds.length} bukti dibagikan
                      {item.includeChronology ? " • Kronologi disertakan" : ""}
                    </p>
                  </div>

                  {!isRevoked && (
                    <Button
                      variant="vault-outline"
                      size="sm"
                      disabled={busyId === item.id}
                      onClick={() => handleRevoke(item.id)}
                      className="border-[#FECACA] text-[var(--vault-danger)] hover:bg-[var(--vault-danger-soft)]"
                    >
                      <RevokeIcon
                        className="h-3.5 w-3.5"
                        strokeWidth={ICON_STROKE_WIDTH}
                      />
                      Cabut Akses Lembaga
                    </Button>
                  )}
                </div>

                {/* Stepper Status Tindak Lanjut */}
                {isRevoked ? (
                  <div className="mt-4 rounded-[var(--radius-sm)] border border-[#FECACA] bg-[var(--vault-danger-soft)] px-3.5 py-2.5 text-xs text-[var(--vault-danger)]">
                    Akses lembaga mitra pada tiket ini telah Anda cabut. Staf
                    lembaga tidak dapat lagi membuka bukti maupun kronologi
                    Anda.
                  </div>
                ) : (
                  <ol
                    aria-label="Tahapan penanganan kasus"
                    className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-5"
                  >
                    {PROGRESS_STEPS.map((step, idx) => {
                      const isDone = idx <= currentIdx;
                      const isCurrent = idx === currentIdx;
                      return (
                        <li
                          key={step.key}
                          className={`rounded-[var(--radius-sm)] border px-2.5 py-2 text-center text-[11px] font-medium ${
                            isCurrent
                              ? "border-[var(--vault-primary)] bg-[var(--vault-primary-soft)] text-[var(--vault-primary)]"
                              : isDone
                                ? "border-[#BBF7D0] bg-[var(--vault-verified-soft)] text-[var(--vault-verified)]"
                                : "border-[var(--vault-border)] bg-[var(--vault-bg)] text-[var(--vault-muted)]"
                          }`}
                        >
                          <span className="block font-mono text-[10px]">
                            0{idx + 1}
                          </span>
                          <span>{step.label}</span>
                        </li>
                      );
                    })}
                  </ol>
                )}

                {item.survivorNote && (
                  <p className="mt-4 text-xs leading-relaxed text-[var(--vault-muted)]">
                    <strong className="text-[var(--vault-ink)]">
                      Catatan awal Anda:
                    </strong>{" "}
                    {item.survivorNote}
                  </p>
                )}

                {sharedFiles.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {sharedFiles.map((ev) => (
                      <span
                        key={ev.id}
                        className="rounded bg-[var(--vault-bg)] px-2 py-0.5 font-mono text-[11px] text-[var(--vault-muted)]"
                      >
                        {ev.evidenceCode}
                      </span>
                    ))}
                  </div>
                )}

                {/* Ruang Pesan Aman (Followup Notes) */}
                <div className="mt-5 rounded-[var(--radius-sm)] border border-[var(--vault-border)] bg-[var(--vault-bg)] p-4">
                  <p className="flex items-center gap-1.5 text-xs font-semibold text-[var(--vault-ink)]">
                    <MessageIcon
                      className="h-3.5 w-3.5 text-[var(--vault-primary)]"
                      strokeWidth={ICON_STROKE_WIDTH}
                    />
                    Ruang Pesan Aman dengan Pendamping ({item.notes.length})
                  </p>

                  {item.notes.length > 0 ? (
                    <ul className="mt-3 space-y-2.5">
                      {item.notes.map((note) => (
                        <li
                          key={note.id}
                          className={`rounded-[var(--radius-sm)] border p-3 text-xs ${
                            note.senderRole === "SURVIVOR"
                              ? "border-[#CCFBF1] bg-[var(--vault-primary-soft)]"
                              : "border-[var(--vault-border)] bg-[var(--vault-surface)]"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-semibold text-[var(--vault-ink)]">
                              {note.senderRole === "SURVIVOR"
                                ? "Anda"
                                : note.senderLabel}
                            </span>
                            <span className="font-mono text-[11px] text-[var(--vault-muted)]">
                              {formatUtcTimestamp(note.createdAt)}
                            </span>
                          </div>
                          <p className="mt-1 leading-relaxed text-[var(--vault-ink)]">
                            {note.message}
                          </p>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-2 text-xs text-[var(--vault-muted)]">
                      Belum ada pesan. Anda dapat mengirim pertanyaan atau
                      informasi tambahan secara aman di sini.
                    </p>
                  )}

                  {!isRevoked && (
                    <form
                      onSubmit={(event) => handleSendNote(event, item.id)}
                      className="mt-3 flex gap-2"
                    >
                      <input
                        type="text"
                        value={drafts[item.id] ?? ""}
                        onChange={(event) =>
                          setDrafts((prev) => ({
                            ...prev,
                            [item.id]: event.target.value,
                          }))
                        }
                        placeholder="Tulis pesan aman untuk pendamping..."
                        className="min-h-[40px] flex-1 rounded-[var(--radius-sm)] border border-[var(--vault-border)] bg-[var(--vault-surface)] px-3 text-xs text-[var(--vault-ink)]"
                      />
                      <Button
                        type="submit"
                        variant="vault-primary"
                        size="sm"
                        disabled={busyId === item.id}
                      >
                        <SendIcon
                          className="h-3.5 w-3.5"
                          strokeWidth={ICON_STROKE_WIDTH}
                        />
                        Kirim
                      </Button>
                    </form>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="rounded-[var(--radius-md)] border border-[var(--vault-border)] bg-[var(--vault-surface)] px-6 py-12 text-center">
          <p className="text-sm text-[var(--vault-muted)]">
            Belum ada tiket laporan aktif. Buka{" "}
            <strong>Pusat Pelaporan</strong> kapan pun Anda siap mengajukan
            pendampingan ke lembaga terverifikasi.
          </p>
        </div>
      )}
    </div>
  );
}
