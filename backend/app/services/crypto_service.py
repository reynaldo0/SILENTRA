import hashlib

from cryptography.fernet import Fernet, InvalidToken

from app.core.config import get_settings


class CryptoService:
    """Menangani integritas SHA-256 dan enkripsi-at-rest AES-256 (Fernet)."""

    def __init__(self, fernet_key: bytes | None = None) -> None:
        key = fernet_key or get_settings().effective_fernet_key
        self._fernet = Fernet(key)

    @staticmethod
    def compute_sha256(raw_bytes: bytes) -> str:
        return hashlib.sha256(raw_bytes).hexdigest()

    def encrypt_bytes(self, raw_bytes: bytes) -> bytes:
        return self._fernet.encrypt(raw_bytes)

    def decrypt_bytes(self, encrypted_bytes: bytes) -> bytes:
        try:
            return self._fernet.decrypt(encrypted_bytes)
        except InvalidToken as exc:
            raise ValueError("Gagal mendekripsi data bukti: kunci atau payload tidak valid.") from exc


def get_crypto_service() -> CryptoService:
    return CryptoService()
