from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.rate_limit import limiter
from app.core.security import (
    create_access_token,
    generate_recovery_key,
    hash_pin,
    verify_pin,
)
from app.models.vault import AccessCode, SupportDirectory, VaultUser
from app.schemas.vault import (
    AuthRegisterRequest,
    AuthTokenResponse,
    AuthUnlockRequest,
    StaffLoginRequest,
)

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post(
    "/register",
    response_model=AuthTokenResponse,
    status_code=status.HTTP_201_CREATED,
)
@limiter.limit("10/hour")
async def register_vault(
    request: Request,
    payload: AuthRegisterRequest,
    db: AsyncSession = Depends(get_db),
) -> AuthTokenResponse:
    _ = request
    clean_code = payload.access_code.strip().upper()
    code_result = await db.execute(
        select(AccessCode).where(
            AccessCode.code == clean_code,
            AccessCode.is_active.is_(True),
        )
    )
    access_code = code_result.scalar_one_or_none()
    if access_code is None:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Kode rujukan mitra tidak valid atau sudah dinonaktifkan.",
        )

    clean_alias = payload.alias.strip()
    existing = await db.execute(
        select(VaultUser).where(VaultUser.alias == clean_alias)
    )
    if existing.scalar_one_or_none() is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Alias brankas sudah digunakan. Pilih nama samaran lain.",
        )

    recovery_key = generate_recovery_key()
    user = VaultUser(
        alias=clean_alias,
        role="SURVIVOR",
        pin_hash=hash_pin(payload.pin.strip()),
        recovery_key_hash=hash_pin(recovery_key),
    )
    access_code.used_count += 1
    db.add(user)
    await db.commit()
    await db.refresh(user)

    token = create_access_token(
        user_id=user.id,
        alias=user.alias,
        role="SURVIVOR",
    )
    return AuthTokenResponse(
        access_token=token,
        alias=user.alias,
        role="SURVIVOR",
        recovery_key=recovery_key,
    )


@router.post("/unlock", response_model=AuthTokenResponse)
@limiter.limit("5/15minute")
async def unlock_vault(
    request: Request,
    payload: AuthUnlockRequest,
    db: AsyncSession = Depends(get_db),
) -> AuthTokenResponse:
    _ = request
    clean_alias = payload.alias.strip()
    pin_candidate = payload.pin.strip()

    result = await db.execute(
        select(VaultUser).where(
            VaultUser.alias == clean_alias,
            VaultUser.role == "SURVIVOR",
        )
    )
    user = result.scalar_one_or_none()

    if user is None or not verify_pin(pin_candidate, user.pin_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Alias atau PIN brankas tidak sesuai.",
        )

    token = create_access_token(
        user_id=user.id,
        alias=user.alias,
        role="SURVIVOR",
    )
    return AuthTokenResponse(
        access_token=token,
        alias=user.alias,
        role="SURVIVOR",
    )


@router.post("/staff-login", response_model=AuthTokenResponse)
@limiter.limit("10/15minute")
async def staff_login(
    request: Request,
    payload: StaffLoginRequest,
    db: AsyncSession = Depends(get_db),
) -> AuthTokenResponse:
    _ = request
    clean_email = payload.email.strip().lower()
    result = await db.execute(
        select(VaultUser).where(
            VaultUser.email == clean_email,
            VaultUser.role.in_(["CASE_WORKER", "SYSTEM_ADMIN"]),
        )
    )
    user = result.scalar_one_or_none()
    if user is None or not verify_pin(payload.password.strip(), user.pin_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Email atau kata sandi staf tidak sesuai.",
        )

    partner_org_name: str | None = None
    if user.partner_org_id:
        org_res = await db.execute(
            select(SupportDirectory).where(SupportDirectory.id == user.partner_org_id)
        )
        org = org_res.scalar_one_or_none()
        if org:
            partner_org_name = org.organization_name

    role_literal = "SYSTEM_ADMIN" if user.role == "SYSTEM_ADMIN" else "CASE_WORKER"
    token = create_access_token(
        user_id=user.id,
        alias=user.alias,
        role=role_literal,
        partner_org_id=user.partner_org_id,
    )
    return AuthTokenResponse(
        access_token=token,
        alias=user.alias,
        role=role_literal,
        partner_org_id=user.partner_org_id,
        partner_org_name=partner_org_name,
    )
