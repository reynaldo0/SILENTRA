from datetime import UTC, datetime
from typing import cast

from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.api.v1.deps import require_role
from app.core.database import get_db
from app.models.vault import (
    CaseHandoff,
    ChronologyEntry,
    Evidence,
    FollowupNote,
    SupportDirectory,
    VaultUser,
)
from app.schemas.vault import (
    CaseHandoffResponse,
    CaseStatus,
    CaseStatusUpdateRequest,
    ChronologyResponse,
    EvidenceResponse,
    FollowupNoteCreateRequest,
    FollowupNoteResponse,
    MitraCaseDetailResponse,
)
from app.services.crypto_service import CryptoService, get_crypto_service
from app.services.storage_service import StorageService, get_storage_service

router = APIRouter(prefix="/mitra", tags=["Mitra Case Worker"])
require_case_worker = require_role("CASE_WORKER")


async def _get_authorized_handoff(
    handoff_id: str,
    current_user: VaultUser,
    db: AsyncSession,
) -> CaseHandoff:
    if not current_user.partner_org_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Akun staf tidak terhubung ke lembaga mitra terverifikasi.",
        )

    res = await db.execute(
        select(CaseHandoff)
        .options(selectinload(CaseHandoff.notes))
        .where(
            CaseHandoff.id == handoff_id,
            CaseHandoff.partner_org_id == current_user.partner_org_id,
        )
    )
    handoff = res.scalar_one_or_none()
    if handoff is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Kasus tidak ditemukan untuk organisasi Anda.",
        )
    if handoff.status == "REVOKED_BY_USER":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Akses kasus ini telah dicabut oleh penyintas.",
        )
    return handoff


@router.get("/cases", response_model=list[CaseHandoffResponse])
async def list_mitra_cases(
    current_user: VaultUser = Depends(require_case_worker),
    db: AsyncSession = Depends(get_db),
) -> list[CaseHandoffResponse]:
    if not current_user.partner_org_id:
        return []

    res = await db.execute(
        select(CaseHandoff)
        .options(selectinload(CaseHandoff.notes))
        .where(
            CaseHandoff.partner_org_id == current_user.partner_org_id,
            CaseHandoff.status != "REVOKED_BY_USER",
        )
        .order_by(CaseHandoff.updated_at.desc())
    )
    handoffs = list(res.scalars().all())
    if not handoffs:
        return []

    org_res = await db.execute(
        select(SupportDirectory).where(SupportDirectory.id == current_user.partner_org_id)
    )
    org = org_res.scalar_one_or_none()
    partner_name = org.organization_name if org else "Lembaga Mitra"

    survivor_ids = {h.survivor_user_id for h in handoffs}
    user_res = await db.execute(
        select(VaultUser).where(VaultUser.id.in_(survivor_ids))
    )
    alias_map = {u.id: u.alias for u in user_res.scalars().all()}

    return [
        CaseHandoffResponse(
            id=h.id,
            case_code=h.case_code,
            partner_org_id=h.partner_org_id,
            partner_org_name=partner_name,
            survivor_alias=alias_map.get(h.survivor_user_id, "Penyintas Anonim"),
            status=cast(CaseStatus, h.status),
            shared_evidence_ids=list(h.shared_evidence_ids or []),
            include_chronology=h.include_chronology,
            survivor_note=h.survivor_note,
            created_at=h.created_at,
            updated_at=h.updated_at,
            notes=[FollowupNoteResponse.model_validate(n) for n in h.notes],
        )
        for h in handoffs
    ]


@router.get("/cases/{handoff_id}", response_model=MitraCaseDetailResponse)
async def get_mitra_case_detail(
    handoff_id: str,
    current_user: VaultUser = Depends(require_case_worker),
    db: AsyncSession = Depends(get_db),
) -> MitraCaseDetailResponse:
    handoff = await _get_authorized_handoff(handoff_id, current_user, db)

    org_res = await db.execute(
        select(SupportDirectory).where(SupportDirectory.id == handoff.partner_org_id)
    )
    org = org_res.scalar_one_or_none()
    partner_name = org.organization_name if org else "Lembaga Mitra"

    surv_res = await db.execute(
        select(VaultUser).where(VaultUser.id == handoff.survivor_user_id)
    )
    survivor = surv_res.scalar_one_or_none()
    survivor_alias = survivor.alias if survivor else "Penyintas Anonim"

    shared_ids = list(handoff.shared_evidence_ids or [])
    shared_evidences: list[EvidenceResponse] = []
    if shared_ids:
        ev_res = await db.execute(
            select(Evidence).where(
                Evidence.user_id == handoff.survivor_user_id,
                Evidence.id.in_(shared_ids),
            )
        )
        shared_evidences = [
            EvidenceResponse.model_validate(ev) for ev in ev_res.scalars().all()
        ]

    chronology_entries: list[ChronologyResponse] = []
    if handoff.include_chronology:
        chr_res = await db.execute(
            select(ChronologyEntry)
            .where(ChronologyEntry.user_id == handoff.survivor_user_id)
            .order_by(ChronologyEntry.incident_date.desc())
        )
        chronology_entries = [
            ChronologyResponse.model_validate(c) for c in chr_res.scalars().all()
        ]

    return MitraCaseDetailResponse(
        id=handoff.id,
        case_code=handoff.case_code,
        partner_org_id=handoff.partner_org_id,
        partner_org_name=partner_name,
        survivor_alias=survivor_alias,
        status=cast(CaseStatus, handoff.status),
        shared_evidence_ids=shared_ids,
        include_chronology=handoff.include_chronology,
        survivor_note=handoff.survivor_note,
        created_at=handoff.created_at,
        updated_at=handoff.updated_at,
        notes=[FollowupNoteResponse.model_validate(n) for n in handoff.notes],
        shared_evidences=shared_evidences,
        chronology_entries=chronology_entries,
    )


@router.get("/cases/{handoff_id}/evidence/{evidence_id}/preview")
async def preview_shared_evidence(
    handoff_id: str,
    evidence_id: str,
    current_user: VaultUser = Depends(require_case_worker),
    db: AsyncSession = Depends(get_db),
    crypto: CryptoService = Depends(get_crypto_service),
    storage: StorageService = Depends(get_storage_service),
) -> Response:
    handoff = await _get_authorized_handoff(handoff_id, current_user, db)
    if evidence_id not in (handoff.shared_evidence_ids or []):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Bukti ini tidak termasuk dalam izin berbagi penyintas.",
        )

    ev_res = await db.execute(
        select(Evidence).where(
            Evidence.id == evidence_id,
            Evidence.user_id == handoff.survivor_user_id,
        )
    )
    record = ev_res.scalar_one_or_none()
    if record is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Bukti tidak ditemukan.",
        )

    encrypted_bytes = storage.read_encrypted(record.storage_object_key)
    decrypted_bytes = crypto.decrypt_bytes(encrypted_bytes)
    return Response(
        content=decrypted_bytes,
        media_type=record.mime_type,
        headers={
            "Cache-Control": "no-store, no-cache, must-revalidate",
            "Content-Disposition": f'inline; filename="{record.original_filename}"',
        },
    )


@router.patch("/cases/{handoff_id}/status", response_model=CaseHandoffResponse)
async def update_mitra_case_status(
    handoff_id: str,
    payload: CaseStatusUpdateRequest,
    current_user: VaultUser = Depends(require_case_worker),
    db: AsyncSession = Depends(get_db),
) -> CaseHandoffResponse:
    handoff = await _get_authorized_handoff(handoff_id, current_user, db)
    handoff.status = payload.status
    handoff.updated_at = datetime.now(UTC)
    await db.commit()
    await db.refresh(handoff)

    org_res = await db.execute(
        select(SupportDirectory).where(SupportDirectory.id == handoff.partner_org_id)
    )
    org = org_res.scalar_one_or_none()
    partner_name = org.organization_name if org else "Lembaga Mitra"

    surv_res = await db.execute(
        select(VaultUser).where(VaultUser.id == handoff.survivor_user_id)
    )
    survivor = surv_res.scalar_one_or_none()

    return CaseHandoffResponse(
        id=handoff.id,
        case_code=handoff.case_code,
        partner_org_id=handoff.partner_org_id,
        partner_org_name=partner_name,
        survivor_alias=survivor.alias if survivor else "Penyintas Anonim",
        status=cast(CaseStatus, handoff.status),
        shared_evidence_ids=list(handoff.shared_evidence_ids or []),
        include_chronology=handoff.include_chronology,
        survivor_note=handoff.survivor_note,
        created_at=handoff.created_at,
        updated_at=handoff.updated_at,
        notes=[FollowupNoteResponse.model_validate(n) for n in handoff.notes],
    )


@router.post(
    "/cases/{handoff_id}/notes",
    response_model=FollowupNoteResponse,
    status_code=status.HTTP_201_CREATED,
)
async def add_mitra_note(
    handoff_id: str,
    payload: FollowupNoteCreateRequest,
    current_user: VaultUser = Depends(require_case_worker),
    db: AsyncSession = Depends(get_db),
) -> FollowupNoteResponse:
    handoff = await _get_authorized_handoff(handoff_id, current_user, db)
    note = FollowupNote(
        handoff_id=handoff.id,
        sender_role="CASE_WORKER",
        sender_label=current_user.alias,
        message=payload.message.strip(),
    )
    handoff.updated_at = datetime.now(UTC)
    db.add(note)
    await db.commit()
    await db.refresh(note)
    return FollowupNoteResponse.model_validate(note)
