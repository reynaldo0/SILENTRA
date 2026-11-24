import secrets
from datetime import UTC, datetime, timedelta

import bcrypt
from jose import JWTError, jwt

from app.core.config import get_settings


def hash_pin(plain_pin: str) -> str:
    salt = bcrypt.gensalt()
    return bcrypt.hashpw(plain_pin.encode("utf-8"), salt).decode("utf-8")


def verify_pin(plain_pin: str, hashed_pin: str) -> bool:
    try:
        return bcrypt.checkpw(
            plain_pin.encode("utf-8"),
            hashed_pin.encode("utf-8"),
        )
    except ValueError:
        return False


def generate_recovery_key() -> str:
    """Menghasilkan kode pemulihan 1x tampil berformat XXXX-XXXX-XXXX."""
    alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"
    parts = ["".join(secrets.choice(alphabet) for _ in range(4)) for _ in range(3)]
    return "-".join(parts)


def create_access_token(
    *,
    user_id: str,
    alias: str,
    role: str = "SURVIVOR",
    partner_org_id: str | None = None,
) -> str:
    settings = get_settings()
    expire = datetime.now(UTC) + timedelta(minutes=settings.jwt_expire_minutes)
    payload: dict[str, object] = {
        "sub": user_id,
        "alias": alias,
        "role": role,
        "partner_org_id": partner_org_id,
        "exp": expire,
        "iat": datetime.now(UTC),
    }
    return jwt.encode(
        payload,
        settings.jwt_secret_key,
        algorithm=settings.jwt_algorithm,
    )


def decode_access_token(token: str) -> dict[str, str | None] | None:
    settings = get_settings()
    try:
        payload = jwt.decode(
            token,
            settings.jwt_secret_key,
            algorithms=[settings.jwt_algorithm],
        )
        sub = payload.get("sub")
        alias = payload.get("alias")
        role = payload.get("role", "SURVIVOR")
        partner_org_id = payload.get("partner_org_id")
        if not isinstance(sub, str) or not isinstance(alias, str) or not isinstance(role, str):
            return None
        return {
            "user_id": sub,
            "alias": alias,
            "role": role,
            "partner_org_id": partner_org_id if isinstance(partner_org_id, str) else None,
        }
    except JWTError:
        return None
