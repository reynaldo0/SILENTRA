from datetime import UTC, datetime
from pathlib import Path

import pytest
from cryptography.fernet import Fernet

from app.models.vault import ChronologyEntry, Evidence
from app.services.crypto_service import CryptoService
from app.services.pdf_service import build_legal_dossier_pdf
from app.services.storage_service import StorageService


def test_aes256_encrypt_decrypt_roundtrip() -> None:
    key = Fernet.generate_key()
    crypto = CryptoService(fernet_key=key)
    plaintext = b"SamarSafe sensitive evidence payload: tangkapan layar ancaman."

    ciphertext = crypto.encrypt_bytes(plaintext)
    decrypted = crypto.decrypt_bytes(ciphertext)

    assert ciphertext != plaintext
    assert b"SamarSafe" not in ciphertext
    assert b"ancaman" not in ciphertext
    assert decrypted == plaintext


def test_wrong_key_cannot_decrypt() -> None:
    crypto_a = CryptoService(fernet_key=Fernet.generate_key())
    crypto_b = CryptoService(fernet_key=Fernet.generate_key())

    ciphertext = crypto_a.encrypt_bytes(b"rahasia")
    with pytest.raises(ValueError):
        crypto_b.decrypt_bytes(ciphertext)


def test_sha256_single_byte_sensitivity() -> None:
    original = b"Bukti percakapan digital asli pada 24 November 2026."
    tampered = b"Bukti percakapan digital asli pada 24 November 2027."

    hash_original = CryptoService.compute_sha256(original)
    hash_tampered = CryptoService.compute_sha256(tampered)

    assert len(hash_original) == 64
    assert len(hash_tampered) == 64
    assert hash_original != hash_tampered
    assert hash_original == CryptoService.compute_sha256(original)


def test_encrypted_storage_roundtrip_and_hard_delete(tmp_path: Path) -> None:
    crypto = CryptoService(fernet_key=Fernet.generate_key())
    storage = StorageService(base_dir=tmp_path)

    raw = b"dokumen-bukti-rahasia"
    encrypted = crypto.encrypt_bytes(raw)
    object_key = storage.save_encrypted(encrypted)

    assert object_key.endswith(".enc")
    on_disk = (tmp_path / object_key).read_bytes()
    assert b"dokumen-bukti-rahasia" not in on_disk
    assert crypto.decrypt_bytes(storage.read_encrypted(object_key)) == raw

    storage.hard_delete(object_key)
    assert not (tmp_path / object_key).exists()


def test_legal_dossier_pdf_generation() -> None:
    now = datetime.now(UTC)
    entry = ChronologyEntry(
        id="chr-test-1",
        user_id="usr-test-1",
        incident_date=now,
        location_text="WhatsApp",
        category="KBGO",
        title="Ancaman penyebaran foto pribadi",
        narrative="Menerima pesan ancaman beruntun dari nomor tidak dikenal.",
        created_at=now,
    )
    ev = Evidence(
        id="evd-test-1",
        user_id="usr-test-1",
        evidence_code="EVD-2026-0001",
        original_filename="screenshot_wa.png",
        mime_type="image/png",
        file_size_bytes=12345,
        storage_object_key="dummy.enc",
        sha256_hash=CryptoService.compute_sha256(b"dummy"),
        category="KBGO",
        description="Tangkapan layar pesan",
        sealed_at_utc=now,
    )

    pdf_bytes = build_legal_dossier_pdf(
        reporter_label="Anonim (Identitas Dirahasiakan)",
        chronology_entries=[entry],
        evidences=[ev],
    )

    assert pdf_bytes.startswith(b"%PDF-")
    assert len(pdf_bytes) > 1000
