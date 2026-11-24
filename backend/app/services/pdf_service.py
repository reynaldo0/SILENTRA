from datetime import UTC, datetime
from io import BytesIO

from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import mm
from reportlab.platypus import (
    Paragraph,
    SimpleDocTemplate,
    Spacer,
    Table,
    TableStyle,
)

from app.models.vault import ChronologyEntry, Evidence


def _fmt_utc(dt: datetime) -> str:
    if dt.tzinfo is None:
        dt = dt.replace(tzinfo=UTC)
    return dt.astimezone(UTC).strftime("%d %b %Y %H:%M UTC")


def build_legal_dossier_pdf(
    *,
    reporter_label: str,
    chronology_entries: list[ChronologyEntry],
    evidences: list[Evidence],
) -> bytes:
    """Menghasilkan dokumen PDF Legal-Ready Dossier menggunakan ReportLab murni."""
    buffer = BytesIO()
    doc = SimpleDocTemplate(
        buffer,
        pagesize=A4,
        rightMargin=18 * mm,
        leftMargin=18 * mm,
        topMargin=18 * mm,
        bottomMargin=18 * mm,
        title="SamarSafe Preliminary Evidence Dossier",
        author="SamarSafe",
    )

    styles = getSampleStyleSheet()
    teal = colors.HexColor("#0F766E")
    slate_ink = colors.HexColor("#0F172A")
    slate_muted = colors.HexColor("#475569")
    border_col = colors.HexColor("#CBD5E1")
    soft_bg = colors.HexColor("#F1F5F9")
    amber_bg = colors.HexColor("#FFFBEB")
    amber_ink = colors.HexColor("#92400E")

    title_style = ParagraphStyle(
        "DossierTitle",
        parent=styles["Heading1"],
        fontName="Helvetica-Bold",
        fontSize=16,
        leading=20,
        textColor=slate_ink,
        spaceAfter=4,
    )
    subtitle_style = ParagraphStyle(
        "DossierSubtitle",
        parent=styles["Normal"],
        fontName="Helvetica",
        fontSize=9.5,
        leading=13,
        textColor=slate_muted,
        spaceAfter=10,
    )
    section_style = ParagraphStyle(
        "SectionHeader",
        parent=styles["Heading2"],
        fontName="Helvetica-Bold",
        fontSize=11,
        leading=15,
        textColor=teal,
        spaceBefore=12,
        spaceAfter=6,
    )
    body_style = ParagraphStyle(
        "BodyTextSmall",
        parent=styles["Normal"],
        fontName="Helvetica",
        fontSize=8.5,
        leading=12,
        textColor=slate_ink,
    )
    mono_style = ParagraphStyle(
        "MonoSmall",
        parent=styles["Normal"],
        fontName="Courier",
        fontSize=7.2,
        leading=10,
        textColor=slate_ink,
    )
    disclaimer_style = ParagraphStyle(
        "DisclaimerStyle",
        parent=styles["Normal"],
        fontName="Helvetica",
        fontSize=8,
        leading=11.5,
        textColor=amber_ink,
    )

    story: list[object] = []

    # Header & Ringkasan Kasus
    story.append(Paragraph("SAMARSAFE — PRELIMINARY EVIDENCE DOSSIER", title_style))
    story.append(
        Paragraph(
            f"Identitas Pelapor: <b>{reporter_label}</b> &nbsp;|&nbsp; "
            f"Dibuat pada: <b>{_fmt_utc(datetime.now(UTC))}</b>",
            subtitle_style,
        )
    )
    story.append(Spacer(1, 4 * mm))

    # Bagian 1: Tabel Kronologi
    story.append(Paragraph("1. Ringkasan Kronologi Kejadian", section_style))
    if chronology_entries:
        chron_rows: list[list[object]] = [
            [
                Paragraph("<b>Waktu (UTC)</b>", body_style),
                Paragraph("<b>Kategori &amp; Lokasi</b>", body_style),
                Paragraph("<b>Uraian Kejadian</b>", body_style),
            ]
        ]
        for entry in sorted(chronology_entries, key=lambda item: item.incident_date):
            chron_rows.append(
                [
                    Paragraph(_fmt_utc(entry.incident_date), mono_style),
                    Paragraph(
                        f"<b>{entry.category}</b><br/>{entry.location_text}",
                        body_style,
                    ),
                    Paragraph(
                        f"<b>{entry.title}</b><br/>{entry.narrative}",
                        body_style,
                    ),
                ]
            )

        chron_table = Table(chron_rows, colWidths=[32 * mm, 40 * mm, 102 * mm], repeatRows=1)
        chron_table.setStyle(
            TableStyle(
                [
                    ("BACKGROUND", (0, 0), (-1, 0), soft_bg),
                    ("GRID", (0, 0), (-1, -1), 0.5, border_col),
                    ("VALIGN", (0, 0), (-1, -1), "TOP"),
                    ("TOPPADDING", (0, 0), (-1, -1), 5),
                    ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
                    ("LEFTPADDING", (0, 0), (-1, -1), 5),
                    ("RIGHTPADDING", (0, 0), (-1, -1), 5),
                ]
            )
        )
        story.append(chron_table)
    else:
        story.append(Paragraph("Tidak ada entri kronologi yang disertakan.", body_style))

    story.append(Spacer(1, 5 * mm))

    # Bagian 2: Inventaris Bukti SHA-256
    story.append(
        Paragraph("2. Inventaris Bukti &amp; Sidik Jari Kriptografi (SHA-256)", section_style)
    )
    if evidences:
        ev_rows: list[list[object]] = [
            [
                Paragraph("<b>Kode</b>", body_style),
                Paragraph("<b>Nama File &amp; Kategori</b>", body_style),
                Paragraph("<b>UTC Timestamp</b>", body_style),
                Paragraph("<b>SHA-256 Hash</b>", body_style),
            ]
        ]
        for ev in evidences:
            ev_rows.append(
                [
                    Paragraph(ev.evidence_code, mono_style),
                    Paragraph(
                        f"<b>{ev.original_filename}</b><br/>{ev.category}",
                        body_style,
                    ),
                    Paragraph(_fmt_utc(ev.sealed_at_utc), mono_style),
                    Paragraph(ev.sha256_hash, mono_style),
                ]
            )

        ev_table = Table(
            ev_rows,
            colWidths=[26 * mm, 44 * mm, 32 * mm, 72 * mm],
            repeatRows=1,
        )
        ev_table.setStyle(
            TableStyle(
                [
                    ("BACKGROUND", (0, 0), (-1, 0), soft_bg),
                    ("GRID", (0, 0), (-1, -1), 0.5, border_col),
                    ("VALIGN", (0, 0), (-1, -1), "TOP"),
                    ("TOPPADDING", (0, 0), (-1, -1), 5),
                    ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
                    ("LEFTPADDING", (0, 0), (-1, -1), 5),
                    ("RIGHTPADDING", (0, 0), (-1, -1), 5),
                ]
            )
        )
        story.append(ev_table)
    else:
        story.append(Paragraph("Tidak ada lampiran bukti yang disertakan.", body_style))

    story.append(Spacer(1, 7 * mm))

    # Disclaimer Hukum (FR-07.2)
    disclaimer_box = Table(
        [
            [
                Paragraph(
                    "<b>DISCLAIMER HUKUM:</b> Dokumen ini merupakan arsip pendamping awal "
                    "(<i>preliminary evidence log</i>) yang disusun oleh penyintas untuk "
                    "membantu proses konsultasi atau pelaporan kepada pendamping hukum, "
                    "LBH, UPTD PPA, maupun aparat penegak hukum. Dokumen ini bukan pengganti "
                    "pemeriksaan forensik digital resmi kepolisian. Keaslian salinan file "
                    "dapat diverifikasi secara independen melalui halaman publik /verify "
                    "menggunakan sidik jari SHA-256 yang tercantum di atas.",
                    disclaimer_style,
                )
            ]
        ],
        colWidths=[174 * mm],
    )
    disclaimer_box.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, -1), amber_bg),
                ("BOX", (0, 0), (-1, -1), 0.75, colors.HexColor("#F59E0B")),
                ("TOPPADDING", (0, 0), (-1, -1), 7),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 7),
                ("LEFTPADDING", (0, 0), (-1, -1), 8),
                ("RIGHTPADDING", (0, 0), (-1, -1), 8),
            ]
        )
    )
    story.append(disclaimer_box)

    doc.build(story)
    return buffer.getvalue()
