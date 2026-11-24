from fastapi import APIRouter, Depends, Query
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.models.vault import SupportDirectory
from app.schemas.vault import SupportOrganizationResponse

router = APIRouter(prefix="/support", tags=["Support Directory"])


@router.get("", response_model=list[SupportOrganizationResponse])
async def list_support_organizations(
    province: str | None = Query(default=None),
    service_type: str | None = Query(default=None),
    db: AsyncSession = Depends(get_db),
) -> list[SupportOrganizationResponse]:
    query = select(SupportDirectory).where(SupportDirectory.is_verified.is_(True))

    if province and province.lower() != "semua":
        query = query.where(SupportDirectory.province == province)
    if service_type and service_type.lower() != "semua":
        query = query.where(SupportDirectory.service_type == service_type)

    result = await db.execute(query.order_by(SupportDirectory.organization_name))
    return [
        SupportOrganizationResponse.model_validate(row)
        for row in result.scalars().all()
    ]
