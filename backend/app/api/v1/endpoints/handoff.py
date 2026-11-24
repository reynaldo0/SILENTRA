import secrets
from datetime import UTC, datetime
from typing import cast

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.api.v1.deps import require_role
from app.core.database import get_db
from app.models.vault import (
    CaseHandoff,
    Evidence,
    FollowupNote,
    SupportDirectory,
    VaultUser,
)
from app.schemas.vault import (
    CaseHandoffCreateRequest,
    CaseHandoffResponse,
    CaseStatus,
    FollowupNoteCreateRequest,
    FollowupNoteResponse,
)

router = APIRouter(prefix="/vault/handoff", tags=["Consent-Based Handoff"])
require_survivor = require_role("SURVIVOR")


def _serialize_handoff(
    handoff: CaseHandoff,
    partner_name: str,
    survivor_alias: str,
) -> CaseHandoffResponse:
    return CaseHandoffResponse(
        id=handoff.id,
        case_code=handoff.case_code,
        partner_org_id=handoff.partner_org_id,
        partner_org_name=partner_name,
        survivor_alias=survivor_alias,
        status=cast(CaseStatus, handoff.status),
        shared_evidence_ids=list(handoff.shared_evidence_ids or []),
        include_chronology=handoff.include_chronology,
        survivor_note=handoff.survivor_note,
        created_at=handoff.created_at,
        updated_at=handoff.updated_at,
        notes=[FollowupNoteResponse.model_validate(n) for n in handoff.notes],
    )


@router.post(
    "",
    response_model=CaseHandoffResponse,
    status_code=status.HTTP_201_CREATED,
)
async def create_handoff(
    payload: CaseHandoffCreateRequest,
    current_user: VaultUser = Depends(require_survivor),
    db: AsyncSession = Depends(get_db),
) -> CaseHandoffResponse:
    org_res = await db.execute(
        select(SupportDirectory).where(
            SupportDirectory.id == payload.partner_org_id,
            SupportDirectory.is_verified.is_(True),
        )
    )
    partner = org_res.scalar_one_or_none()
    if partner is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Lembaga mitra terverifikasi tidak ditemukan.",
        )

    valid_evidence_ids: list[str] = []
    if payload.shared_evidence_ids:
        ev_res = await db.execute(
            select(Evidence.id).where(
                Evidence.user_id == current_user.id,
                Evidence.id.in_(payload.shared_evidence_ids),
            )
        )
        valid_evidence_ids = list(ev_res.scalars().all())

    year = datetime.now(UTC).year
    case_code = f"CASE-{year}-{secrets.randbelow(9000) + 1000}"

    handoff = CaseHandoff(
        case_code=case_code,
        survivor_user_id=current_user.id,
        partner_org_id=partner.id,
        status="SUBMITTED",
        shared_evidence_ids=valid_evidence_ids,
        include_chronology=payload.include_chronology,
        survivor_note=payload.survivor_note.strip(),
    )
    db.add(handoff)
    await db.commit()

    refreshed = await db.execute(
        select(CaseHandoff)
        .options(selectinload(CaseHandoff.notes))
        .where(CaseHandoff.id == handoff.id)
    )
    saved = refreshed.scalar_one()
    return _serialize_handoff(saved, partner.organization_name, current_user.alias)


@router.get("", response_model=list[CaseHandoffResponse])
async def list_survivor_handoffs(
    current_user: VaultUser = Depends(require_survivor),
    db: AsyncSession = Depends(get_db),
) -> list[CaseHandoffResponse]:
    res = await db.execute(
        select(CaseHandoff)
        .options(selectinload(CaseHandoff.notes))
        .where(CaseHandoff.survivor_user_id == current_user.id)
        .order_by(CaseHandoff.created_at.desc())
    )
    handoffs = list(res.scalars().all())
    if not handoffs:
        return []

    org_ids = {h.partner_org_id for h in handoffs}
    org_res = await db.execute(
        select(SupportDirectory).where(SupportDirectory.id.in_(org_ids))
    )
    org_map = {org.id: org.organization_name for org in org_res.scalars().all()}

    return [
        _serialize_handoff(
            h,
            org_map.get(h.partner_org_id, "Lembaga Mitra"),
            current_user.alias,
        )
        for h in handoffs
    ]


@router.post(
    "/{handoff_id}/notes",
    response_model=FollowupNoteResponse,
    status_code=status.HTTP_201_CREATED,
)
async def add_survivor_note(
    handoff_id: str,
    payload: FollowupNoteCreateRequest,
    current_user: VaultUser = Depends(require_survivor),
    db: AsyncSession = Depends(get_db),
) -> FollowupNoteResponse:
    res = await db.execute(
        select(CaseHandoff).where(
            CaseHandoff.id == handoff_id,
            CaseHandoff.survivor_user_id == current_user.id,
        )
    )
    handoff = res.scalar_one_or_none()
    if handoff is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Pengajuan pendampingan tidak ditemukan.",
        )
    if handoff.status == "REVOKED_BY_USER":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Akses lembaga pada kasus ini sudah dicabut.",
        )

    note = FollowupNote(
        handoff_id=handoff.id,
        sender_role="SURVIVOR",
        sender_label=current_user.alias,
        message=payload.message.strip(),
    )
    handoff.updated_at = datetime.now(UTC)
    db.add(note)
    await db.commit()
    await db.refresh(note)
    return FollowupNoteResponse.model_validate(note)


@router.post("/{handoff_id}/revoke", response_model=CaseHandoffResponse)
async def revoke_handoff_access(
    handoff_id: str,
    current_user: VaultUser = Depends(require_survivor),
    db: AsyncSession = Depends(get_db),
) -> CaseHandoffResponse:
    res = await db.execute(
        select(CaseHandoff)
        .options(selectinload(CaseHandoff.notes))
        .where(
            CaseHandoff.id == handoff_id,
            CaseHandoff.survivor_user_id == current_user.id,
        )
    )
    handoff = res.scalar_one_or_none()
    if handoff is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Pengajuan pendampingan tidak ditemukan.",
        )

    handoff.status = "REVOKED_BY_USER"
    handoff.updated_at = datetime.now(UTC)
    await db.commit()
    await db.refresh(handoff)

    org_res = await db.execute(
        select(SupportDirectory).where(SupportDirectory.id == handoff.partner_org_id)
    )
    org = org_res.scalar_one_or_none()
    partner_name = org.organization_name if org else "Lembaga Mitra"

    return _serialize_handoff(handoff, partner_name, current_user.alias)
