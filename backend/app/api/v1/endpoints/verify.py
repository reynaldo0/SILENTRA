from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.models.vault import Evidence
from app.schemas.vault import VerifyResponse
from app.services.crypto_service import CryptoService

router = APIRouter(prefix="/verify", tags=["Public Verification"])


@router.post("", response_model=VerifyResponse)
async def verify_evidence_integrity(
    file: UploadFile | None = File(default=None),
    sha256_hash: str | None = Form(default=None),
    db: AsyncSession = Depends(get_db),
) -> VerifyResponse:
    computed_hash: str | None = None

    if file is not None:
        raw_bytes = await file.read()
        if not raw_bytes:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="File verifikasi tidak boleh kosong.",
            )
        computed_hash = CryptoService.compute_sha256(raw_bytes)
    elif sha256_hash and sha256_hash.strip():
        computed_hash = sha256_hash.strip().lower()

    if not computed_hash:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Unggah file asli atau masukkan kode hash SHA-256.",
        )

    result = await db.execute(
        select(Evidence).where(Evidence.sha256_hash == computed_hash)
    )
    matched = result.scalar_one_or_none()

    if matched is None:
        return VerifyResponse(
            verified=False,
            status_label="TIDAK COCOK (Telah Diubah atau Tidak Tercatat)",
            computed_sha256=computed_hash,
        )

    return VerifyResponse(
        verified=True,
        status_label="TERVERIFIKASI (Identik)",
        computed_sha256=computed_hash,
        evidence_code=matched.evidence_code,
        original_filename=matched.original_filename,
        sealed_at_utc=matched.sealed_at_utc,
    )
