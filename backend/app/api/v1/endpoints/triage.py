from fastapi import APIRouter, Depends, Request
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.v1.deps import require_role
from app.core.database import get_db
from app.core.rate_limit import limiter
from app.models.vault import SupportDirectory, VaultUser
from app.schemas.vault import TriageRecommendRequest, TriageRecommendResponse
from app.services.jev_service import (
    JevTriageService,
    PartnerCandidate,
    get_jev_triage_service,
)

router = APIRouter(prefix="/triage", tags=["Smart Triage"])
require_survivor = require_role("SURVIVOR")


@router.post("/recommend", response_model=TriageRecommendResponse)
@limiter.limit("20/hour")
async def recommend_triage(
    request: Request,
    payload: TriageRecommendRequest,
    current_user: VaultUser = Depends(require_survivor),
    db: AsyncSession = Depends(get_db),
    jev_service: JevTriageService = Depends(get_jev_triage_service),
) -> TriageRecommendResponse:
    """Rekomendasi triage & lembaga rujukan tanpa menyimpan teks atau mengakses file bukti."""
    _ = (request, current_user)

    org_res = await db.execute(
        select(SupportDirectory).where(SupportDirectory.is_verified.is_(True))
    )
    partners = [
        PartnerCandidate(
            id=org.id,
            organization_name=org.organization_name,
            service_type=org.service_type,
        )
        for org in org_res.scalars().all()
    ]

    decision = await jev_service.recommend(
        summary_text=payload.summary_text,
        selected_category=payload.selected_category,
        is_immediate_danger=payload.is_immediate_danger,
        consent_external_ai=payload.consent_external_ai,
        partners=partners,
    )

    return TriageRecommendResponse(
        urgency=decision.urgency,
        recommended_category=decision.recommended_category,
        recommended_partner_id=decision.recommended_partner_id,
        recommended_partner_name=decision.recommended_partner_name,
        recommended_service_type=decision.recommended_service_type,
        rationale=decision.rationale,
        first_step_guidance=decision.first_step_guidance,
        source=decision.source,
        pii_redacted_count=decision.pii_redacted_count,
        immediate_danger_suggested=decision.immediate_danger_suggested,
    )
