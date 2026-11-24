from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.security import create_access_token, hash_pin, verify_pin
from app.models.vault import VaultUser
from app.schemas.vault import (
    AuthRegisterRequest,
    AuthTokenResponse,
    AuthUnlockRequest,
)

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post(
    "/register",
    response_model=AuthTokenResponse,
    status_code=status.HTTP_201_CREATED,
)
async def register_vault(
    payload: AuthRegisterRequest,
    db: AsyncSession = Depends(get_db),
) -> AuthTokenResponse:
    clean_alias = payload.alias.strip()
    existing = await db.execute(
        select(VaultUser).where(VaultUser.alias == clean_alias)
    )
    if existing.scalar_one_or_none() is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Nama samaran sudah digunakan. Pilih alias lain.",
        )

    user = VaultUser(
        alias=clean_alias,
        pin_hash=hash_pin(payload.pin.strip()),
    )
    db.add(user)
    await db.commit()
    await db.refresh(user)

    token = create_access_token(user_id=user.id, alias=user.alias)
    return AuthTokenResponse(access_token=token, alias=user.alias)


@router.post("/unlock", response_model=AuthTokenResponse)
async def unlock_vault(
    payload: AuthUnlockRequest,
    db: AsyncSession = Depends(get_db),
) -> AuthTokenResponse:
    pin_candidate = payload.pin.strip()

    query = select(VaultUser)
    if payload.alias:
        query = query.where(VaultUser.alias == payload.alias.strip())

    result = await db.execute(query)
    users = result.scalars().all()

    matched_user: VaultUser | None = None
    for user in users:
        if verify_pin(pin_candidate, user.pin_hash):
            matched_user = user
            break

    if matched_user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="PIN atau frasa sandi tidak sesuai.",
        )

    token = create_access_token(user_id=matched_user.id, alias=matched_user.alias)
    return AuthTokenResponse(access_token=token, alias=matched_user.alias)
