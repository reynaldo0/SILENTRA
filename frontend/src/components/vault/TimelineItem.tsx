import { Badge } from "@/components/ui/Badge";
import { formatUtcTimestamp } from "@/lib/crypto-client";
import { AppIcons, ICON_STROKE_WIDTH } from "@/lib/icon-map";
import type { ChronologyEntry, EvidenceItem } from "@/types/vault";

interface TimelineItemProps {
  entry: ChronologyEntry;
  linkedEvidence?: EvidenceItem;
  onDelete?: (id: string) => void;
}

export function TimelineItem({
  entry,
  linkedEvidence,
  onDelete,
}: TimelineItemProps) {
  const CalendarIcon = AppIcons.calendar;
  const LocationIcon = AppIcons.location;
  const DocIcon = AppIcons.document;
  const DeleteIcon = AppIcons.delete;

  return (
    <li className="relative pl-7 pb-6 last:pb-0">
      <span
        className="absolute left-[7px] top-2 bottom-0 w-px bg-[var(--vault-border)]"
        aria-hidden="true"
      />
      <span
        className="absolute left-0 top-1.5 h-3.5 w-3.5 rounded-full border-2 border-[var(--vault-primary)] bg-[var(--vault-surface)]"
        aria-hidden="true"
      />

      <div className="rounded-[var(--radius-md)] border border-[var(--vault-border)] bg-[var(--vault-surface)] p-5 shadow-[var(--shadow-subtle)]">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="vault-primary">{entry.category}</Badge>
            <span className="inline-flex items-center gap-1.5 font-mono text-xs text-[var(--vault-muted)]">
              <CalendarIcon className="h-3.5 w-3.5" strokeWidth={ICON_STROKE_WIDTH} />
              {formatUtcTimestamp(entry.incidentDate)}
            </span>
          </div>

          {onDelete && (
            <button
              type="button"
              onClick={() => onDelete(entry.id)}
              aria-label={`Hapus catatan ${entry.title}`}
              className="inline-flex min-h-[36px] items-center gap-1 rounded-[var(--radius-sm)] px-2 text-xs text-[var(--vault-muted)] hover:bg-[var(--vault-danger-soft)] hover:text-[var(--vault-danger)] cursor-pointer"
            >
              <DeleteIcon className="h-3.5 w-3.5" strokeWidth={ICON_STROKE_WIDTH} />
              <span>Hapus</span>
            </button>
          )}
        </div>

        <h3 className="mt-3 text-base font-semibold text-[var(--vault-ink)]">
          {entry.title}
        </h3>

        <p className="mt-2 text-sm leading-relaxed text-[var(--vault-muted)]">
          {entry.narrative}
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-[var(--vault-border)] pt-3 text-xs text-[var(--vault-muted)]">
          <span className="inline-flex items-center gap-1.5">
            <LocationIcon className="h-3.5 w-3.5" strokeWidth={ICON_STROKE_WIDTH} />
            {entry.locationText}
          </span>

          {entry.perpetratorLabel && (
            <span>Pihak terkait: {entry.perpetratorLabel}</span>
          )}

          {linkedEvidence && (
            <span className="inline-flex items-center gap-1.5 rounded bg-[var(--vault-primary-soft)] px-2 py-0.5 font-mono text-[11px] text-[var(--vault-primary)]">
              <DocIcon className="h-3 w-3" strokeWidth={ICON_STROKE_WIDTH} />
              {linkedEvidence.evidenceCode} ({linkedEvidence.originalFilename})
            </span>
          )}
        </div>
      </div>
    </li>
  );
}
