import secrets
from datetime import UTC, datetime

from fastapi import APIRouter, Depends, File, Form, HTTPException, Response, UploadFile, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.v1.deps import require_role
from app.core.database import get_db
from app.models.vault import Evidence, VaultUser
from app.schemas.vault import EvidenceResponse
from app.services.crypto_service import CryptoService, get_crypto_service
from app.services.storage_service import StorageService, get_storage_service

router = APIRouter(prefix="/evidence", tags=["Evidence Vault"])
require_survivor = require_role("SURVIVOR")

MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024  # 10 MB
ALLOWED_MIME_TYPES = {
    "image/jpeg",
    "image/png",
    "image/webp",
    "application/pdf",
    "audio/mpeg",
    "audio/wav",
    "audio/x-wav",
    "text/plain",
}
ALLOWED_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp", ".pdf", ".mp3", ".wav", ".txt"}


def _is_allowed_file(filename: str, content_type: str | None) -> bool:
    ext = ""
    if "." in filename:
        ext = "." + filename.rsplit(".", 1)[1].lower()
    return (content_type in ALLOWED_MIME_TYPES) or (ext in ALLOWED_EXTENSIONS)


@router.post(
    "/upload",
    response_model=EvidenceResponse,
    status_code=status.HTTP_201_CREATED,
)
async def upload_evidence(
    file: UploadFile = File(...),
    category: str = Form("KBGO"),
    description: str = Form(""),
    current_user: VaultUser = Depends(require_survivor),
    db: AsyncSession = Depends(get_db),
    crypto: CryptoService = Depends(get_crypto_service),
    storage: StorageService = Depends(get_storage_service),
) -> EvidenceResponse:
    original_name = (file.filename or "evidence_file").strip()[:255]
    content_type = file.content_type or "application/octet-stream"

    if not _is_allowed_file(original_name, content_type):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Format file tidak diizinkan. Gunakan JPG, PNG, WEBP, PDF, MP3, WAV, atau TXT.",
        )

    raw_bytes = await file.read()
    if len(raw_bytes) == 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="File kosong tidak dapat diamankan.",
        )
    if len(raw_bytes) > MAX_FILE_SIZE_BYTES:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail="Ukuran file melebihi batas maksimal 10 MB.",
        )

    # 1. Integrity Sealing: SHA-256 + UTC timestamp sebelum enkripsi
    sha256_hash = crypto.compute_sha256(raw_bytes)
    sealed_at = datetime.now(UTC)

    # 2. Encryption at Rest: AES-256 / Fernet
    encrypted_bytes = crypto.encrypt_bytes(raw_bytes)
    object_key = storage.save_encrypted(encrypted_bytes)

    evidence_code = f"EVD-{sealed_at.year}-{secrets.randbelow(9000) + 1000}"

    record = Evidence(
        user_id=current_user.id,
        evidence_code=evidence_code,
        original_filename=original_name,
        mime_type=content_type,
        file_size_bytes=len(raw_bytes),
        storage_object_key=object_key,
        sha256_hash=sha256_hash,
        category=category.strip()[:50] or "KBGO",
        description=description.strip()[:1000],
        sealed_at_utc=sealed_at,
    )
    db.add(record)
    await db.commit()
    await db.refresh(record)

    return EvidenceResponse.model_validate(record)


@router.get("", response_model=list[EvidenceResponse])
async def list_evidences(
    current_user: VaultUser = Depends(require_survivor),
    db: AsyncSession = Depends(get_db),
) -> list[EvidenceResponse]:
    result = await db.execute(
        select(Evidence)
        .where(Evidence.user_id == current_user.id)
        .order_by(Evidence.sealed_at_utc.desc())
    )
    return [EvidenceResponse.model_validate(row) for row in result.scalars().all()]


@router.get("/{evidence_id}/preview")
async def preview_evidence(
    evidence_id: str,
    current_user: VaultUser = Depends(require_survivor),
    db: AsyncSession = Depends(get_db),
    crypto: CryptoService = Depends(get_crypto_service),
    storage: StorageService = Depends(get_storage_service),
) -> Response:
    result = await db.execute(
        select(Evidence).where(
            Evidence.id == evidence_id,
            Evidence.user_id == current_user.id,
        )
    )
    record = result.scalar_one_or_none()
    if record is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Bukti tidak ditemukan.",
        )

    try:
        encrypted_bytes = storage.read_encrypted(record.storage_object_key)
        decrypted_bytes = crypto.decrypt_bytes(encrypted_bytes)
    except (FileNotFoundError, ValueError) as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(exc),
        ) from exc

    return Response(
        content=decrypted_bytes,
        media_type=record.mime_type,
        headers={
            "Cache-Control": "no-store, no-cache, must-revalidate",
            "Pragma": "no-cache",
            "Content-Disposition": f'inline; filename="{record.original_filename}"',
        },
    )


@router.delete("/{evidence_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_evidence(
    evidence_id: str,
    current_user: VaultUser = Depends(require_survivor),
    db: AsyncSession = Depends(get_db),
    storage: StorageService = Depends(get_storage_service),
) -> Response:
    result = await db.execute(
        select(Evidence).where(
            Evidence.id == evidence_id,
            Evidence.user_id == current_user.id,
        )
    )
    record = result.scalar_one_or_none()
    if record is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Bukti tidak ditemukan.",
        )

    storage.hard_delete(record.storage_object_key)
    await db.delete(record)
    await db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
