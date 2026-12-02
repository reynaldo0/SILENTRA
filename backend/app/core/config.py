from functools import lru_cache
from pathlib import Path

from cryptography.fernet import Fernet
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    app_name: str = "SILENTRA API"
    app_env: str = "development"
    database_url: str = "sqlite+aiosqlite:///./samarsafe_local.db"

    vault_master_key: str = ""
    jwt_secret_key: str = "dev-ephemeral-jwt-secret-change-in-production"
    jwt_algorithm: str = "HS256"
    jwt_expire_minutes: int = 60

    cors_origins: str = "http://localhost:3000,http://127.0.0.1:3000"
    encrypted_storage_dir: str = "./encrypted_storage"

    seed_demo_data: bool = True
    enable_docs: bool = True
    skip_startup_init: bool = False

    # JEV Decision AI (OpenRouter) — Proposal 4.2 fail-safe circuit breaker
    jev_enabled: bool = False
    openrouter_api_key: str = ""
    jev_model: str = "typesafe/jev-1.14"
    jev_endpoint: str = "https://openrouter.ai/api/alpha/decisions"
    jev_timeout_ms: int = 2000
    jev_retries: int = 1
    jev_breaker_failures: int = 3
    jev_breaker_cooldown_s: int = 600

    @property
    def is_production(self) -> bool:
        return self.app_env.strip().lower() == "production"

    @property
    def cors_origin_list(self) -> list[str]:
        return [
            origin.strip()
            for origin in self.cors_origins.split(",")
            if origin.strip()
        ]

    @property
    def storage_path(self) -> Path:
        path = Path(self.encrypted_storage_dir).resolve()
        path.mkdir(parents=True, exist_ok=True)
        return path

    @property
    def effective_fernet_key(self) -> bytes:
        if self.vault_master_key and not self.vault_master_key.startswith("REPLACE_"):
            return self.vault_master_key.encode("utf-8")
        if self.is_production:
            raise RuntimeError(
                "VAULT_MASTER_KEY wajib diisi dengan kunci Fernet valid saat APP_ENV=production."
            )
        # Ephemeral dev key when .env is not configured yet
        return _DEV_EPHEMERAL_FERNET_KEY

    def validate_runtime_security(self) -> None:
        """Fail fast saat production jika kunci kriptografi/JWT masih placeholder."""
        if not self.is_production:
            return
        if not self.vault_master_key or self.vault_master_key.startswith("REPLACE_"):
            raise RuntimeError(
                "VAULT_MASTER_KEY wajib dikonfigurasi di environment production."
            )
        try:
            Fernet(self.vault_master_key.encode("utf-8"))
        except Exception as exc:
            raise RuntimeError(
                "VAULT_MASTER_KEY bukan kunci Fernet 32-byte url-safe base64 yang valid."
            ) from exc
        if (
            not self.jwt_secret_key
            or self.jwt_secret_key.startswith("REPLACE_")
            or self.jwt_secret_key == "dev-ephemeral-jwt-secret-change-in-production"
            or len(self.jwt_secret_key) < 32
        ):
            raise RuntimeError(
                "JWT_SECRET_KEY wajib diisi minimal 32 karakter acak saat APP_ENV=production."
            )


_DEV_EPHEMERAL_FERNET_KEY = Fernet.generate_key()


@lru_cache
def get_settings() -> Settings:
    return Settings()
