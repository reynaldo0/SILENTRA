"""Zero-Knowledge Admin Router.

ATURAN MUTLAK: SYSTEM_ADMIN dilarang memiliki akses ke tabel evidences maupun
chronology_entries. Modul ini hanya mengelola verifikasi lembaga mitra,
penerbitan access_codes, dan statistik agregat anonim.
"""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.v1.deps import require_role
from app.core.database import get_db
from app.models.vault import AccessCode, CaseHandoff, SupportDirectory, VaultUser
from app.schemas.vault import (
    AccessCodeCreateRequest,
    AccessCodeResponse,
    AdminAnalyticsResponse,
    SupportOrganizationResponse,
)

router = APIRouter(prefix="/admin", tags=["Zero-Knowledge Admin"])
require_admin = require_role("SYSTEM_ADMIN")


@router.get("/analytics", response_model=AdminAnalyticsResponse)
async def get_anonymous_analytics(
    _admin: VaultUser = Depends(require_admin),
    db: AsyncSession = Depends(get_db),
) -> AdminAnalyticsResponse:
    verified_partners_res = await db.execute(
        select(func.count(SupportDirectory.id)).where(
            SupportDirectory.is_verified.is_(True)
        )
    )
    active_codes_res = await db.execute(
        select(func.count(AccessCode.id)).where(AccessCode.is_active.is_(True))
    )
    handoffs_res = await db.execute(select(CaseHandoff))
    handoffs = list(handoffs_res.scalars().all())

    orgs_res = await db.execute(select(SupportDirectory))
    org_map = {org.id: org.organization_name for org in orgs_res.scalars().all()}

    by_status: dict[str, int] = {}
    by_partner: dict[str, int] = {}
    for h in handoffs:
        by_status[h.status] = by_status.get(h.status, 0) + 1
        if h.status != "REVOKED_BY_USER":
            name = org_map.get(h.partner_org_id, "Lainnya")
            by_partner[name] = by_partner.get(name, 0) + 1

    return AdminAnalyticsResponse(
        total_verified_partners=int(verified_partners_res.scalar() or 0),
        total_active_access_codes=int(active_codes_res.scalar() or 0),
        total_handoffs=len(handoffs),
        handoffs_by_status=by_status,
        active_cases_by_partner=by_partner,
    )


@router.get("/partners", response_model=list[SupportOrganizationResponse])
async def list_all_partners(
    _admin: VaultUser = Depends(require_admin),
    db: AsyncSession = Depends(get_db),
) -> list[SupportOrganizationResponse]:
    res = await db.execute(
        select(SupportDirectory).order_by(SupportDirectory.organization_name)
    )
    return [SupportOrganizationResponse.model_validate(r) for r in res.scalars().all()]


@router.patch("/partners/{partner_id}/verify", response_model=SupportOrganizationResponse)
async def toggle_partner_verification(
    partner_id: str,
    _admin: VaultUser = Depends(require_admin),
    db: AsyncSession = Depends(get_db),
) -> SupportOrganizationResponse:
    res = await db.execute(
        select(SupportDirectory).where(SupportDirectory.id == partner_id)
    )
    partner = res.scalar_one_or_none()
    if partner is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Lembaga mitra tidak ditemukan.",
        )

    partner.is_verified = not partner.is_verified
    await db.commit()
    await db.refresh(partner)
    return SupportOrganizationResponse.model_validate(partner)


@router.get("/access-codes", response_model=list[AccessCodeResponse])
async def list_access_codes(
    _admin: VaultUser = Depends(require_admin),
    db: AsyncSession = Depends(get_db),
) -> list[AccessCodeResponse]:
    res = await db.execute(
        select(AccessCode).order_by(AccessCode.created_at.desc())
    )
    return [AccessCodeResponse.model_validate(r) for r in res.scalars().all()]


@router.post(
    "/access-codes",
    response_model=AccessCodeResponse,
    status_code=status.HTTP_201_CREATED,
)
async def create_access_code(
    payload: AccessCodeCreateRequest,
    _admin: VaultUser = Depends(require_admin),
    db: AsyncSession = Depends(get_db),
) -> AccessCodeResponse:
    clean_code = payload.code.strip().upper()
    existing = await db.execute(
        select(AccessCode).where(AccessCode.code == clean_code)
    )
    if existing.scalar_one_or_none() is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Kode rujukan tersebut sudah ada.",
        )

    code_row = AccessCode(
        code=clean_code,
        partner_org_id=payload.partner_org_id,
        issued_by=payload.issued_by.strip(),
        is_active=True,
    )
    db.add(code_row)
    await db.commit()
    await db.refresh(code_row)
    return AccessCodeResponse.model_validate(code_row)


@router.patch("/access-codes/{code_id}/toggle", response_model=AccessCodeResponse)
async def toggle_access_code(
    code_id: str,
    _admin: VaultUser = Depends(require_admin),
    db: AsyncSession = Depends(get_db),
) -> AccessCodeResponse:
    res = await db.execute(select(AccessCode).where(AccessCode.id == code_id))
    code_row = res.scalar_one_or_none()
    if code_row is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Kode rujukan tidak ditemukan.",
        )

    code_row.is_active = not code_row.is_active
    await db.commit()
    await db.refresh(code_row)
    return AccessCodeResponse.model_validate(code_row)
