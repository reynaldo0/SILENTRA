from datetime import UTC, datetime

from fastapi import APIRouter, Depends, Response
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.v1.deps import require_role
from app.core.database import get_db
from app.models.vault import ChronologyEntry, Evidence, VaultUser
from app.schemas.vault import DossierExportRequest
from app.services.pdf_service import build_legal_dossier_pdf

router = APIRouter(prefix="/dossier", tags=["Legal Dossier"])
require_survivor = require_role("SURVIVOR")


@router.post("/export")
async def export_dossier_pdf(
    payload: DossierExportRequest,
    current_user: VaultUser = Depends(require_survivor),
    db: AsyncSession = Depends(get_db),
) -> Response:
    chron_query = select(ChronologyEntry).where(
        ChronologyEntry.user_id == current_user.id
    )
    if payload.chronology_ids:
        chron_query = chron_query.where(
            ChronologyEntry.id.in_(payload.chronology_ids)
        )
    chron_result = await db.execute(chron_query)
    chronology_entries = list(chron_result.scalars().all())

    ev_query = select(Evidence).where(Evidence.user_id == current_user.id)
    if payload.evidence_ids:
        ev_query = ev_query.where(Evidence.id.in_(payload.evidence_ids))
    ev_result = await db.execute(ev_query)
    evidences = list(ev_result.scalars().all())

    reporter_label = (
        "Anonim (Identitas Dirahasiakan)"
        if payload.anonymous_mode
        else current_user.alias
    )

    pdf_bytes = build_legal_dossier_pdf(
        reporter_label=reporter_label,
        chronology_entries=chronology_entries,
        evidences=evidences,
    )

    date_stamp = datetime.now(UTC).strftime("%Y%m%d")
    filename = f"SamarSafe_Dossier_{date_stamp}.pdf"
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={
            "Content-Disposition": f'attachment; filename="{filename}"',
            "Cache-Control": "no-store",
        },
    )
