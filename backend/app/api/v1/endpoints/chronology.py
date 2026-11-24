from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.v1.deps import require_role
from app.core.database import get_db
from app.models.vault import ChronologyEntry, VaultUser
from app.schemas.vault import ChronologyCreateRequest, ChronologyResponse

router = APIRouter(prefix="/chronology", tags=["Chronology"])
require_survivor = require_role("SURVIVOR")


@router.get("", response_model=list[ChronologyResponse])
async def list_chronology(
    current_user: VaultUser = Depends(require_survivor),
    db: AsyncSession = Depends(get_db),
) -> list[ChronologyResponse]:
    result = await db.execute(
        select(ChronologyEntry)
        .where(ChronologyEntry.user_id == current_user.id)
        .order_by(ChronologyEntry.incident_date.desc())
    )
    return [ChronologyResponse.model_validate(row) for row in result.scalars().all()]


@router.post(
    "",
    response_model=ChronologyResponse,
    status_code=status.HTTP_201_CREATED,
)
async def create_chronology_entry(
    payload: ChronologyCreateRequest,
    current_user: VaultUser = Depends(require_survivor),
    db: AsyncSession = Depends(get_db),
) -> ChronologyResponse:
    entry = ChronologyEntry(
        user_id=current_user.id,
        incident_date=payload.incident_date,
        location_text=payload.location_text.strip(),
        perpetrator_label=payload.perpetrator_label.strip()
        if payload.perpetrator_label
        else None,
        category=payload.category.strip(),
        title=payload.title.strip(),
        narrative=payload.narrative.strip(),
        linked_evidence_id=payload.linked_evidence_id,
    )
    db.add(entry)
    await db.commit()
    await db.refresh(entry)
    return ChronologyResponse.model_validate(entry)


@router.delete("/{entry_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_chronology_entry(
    entry_id: str,
    current_user: VaultUser = Depends(require_survivor),
    db: AsyncSession = Depends(get_db),
) -> Response:
    result = await db.execute(
        select(ChronologyEntry).where(
            ChronologyEntry.id == entry_id,
            ChronologyEntry.user_id == current_user.id,
        )
    )
    entry = result.scalar_one_or_none()
    if entry is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Catatan kronologi tidak ditemukan.",
        )

    await db.delete(entry)
    await db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
