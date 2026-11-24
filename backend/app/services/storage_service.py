import uuid
from pathlib import Path

from app.core.config import get_settings


class StorageService:
    """Menyimpan hanya ciphertext (.enc) dengan nama UUIDv4 acak (zero-plaintext on disk)."""

    def __init__(self, base_dir: Path | None = None) -> None:
        self._base_dir = (base_dir or get_settings().storage_path).resolve()
        self._base_dir.mkdir(parents=True, exist_ok=True)

    def _safe_path(self, object_key: str) -> Path:
        clean_name = Path(object_key).name
        target = (self._base_dir / clean_name).resolve()
        if target.parent != self._base_dir:
            raise ValueError("Object key tidak valid.")
        return target

    def save_encrypted(self, encrypted_bytes: bytes) -> str:
        object_key = f"{uuid.uuid4().hex}.enc"
        target = self._safe_path(object_key)
        target.write_bytes(encrypted_bytes)
        return object_key

    def read_encrypted(self, object_key: str) -> bytes:
        target = self._safe_path(object_key)
        if not target.exists():
            raise FileNotFoundError("File terenkripsi tidak ditemukan di penyimpanan.")
        return target.read_bytes()

    def hard_delete(self, object_key: str) -> None:
        target = self._safe_path(object_key)
        if target.exists():
            target.unlink()


def get_storage_service() -> StorageService:
    return StorageService()
