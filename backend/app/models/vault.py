import uuid
from datetime import UTC, datetime

from sqlalchemy import Boolean, DateTime, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


def _utc_now() -> datetime:
    return datetime.now(UTC)


def _uuid_str() -> str:
    return str(uuid.uuid4())


class VaultUser(Base):
    __tablename__ = "vault_users"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=_uuid_str)
    alias: Mapped[str] = mapped_column(String(64), unique=True, nullable=False, index=True)
    pin_hash: Mapped[str] = mapped_column(Text, nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, default=_utc_now
    )

    evidences: Mapped[list["Evidence"]] = relationship(
        back_populates="user", cascade="all, delete-orphan"
    )
    chronology_entries: Mapped[list["ChronologyEntry"]] = relationship(
        back_populates="user", cascade="all, delete-orphan"
    )


class Evidence(Base):
    __tablename__ = "evidences"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=_uuid_str)
    user_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("vault_users.id", ondelete="CASCADE"), nullable=False, index=True
    )
    evidence_code: Mapped[str] = mapped_column(String(32), unique=True, nullable=False)
    original_filename: Mapped[str] = mapped_column(String(255), nullable=False)
    mime_type: Mapped[str] = mapped_column(String(100), nullable=False)
    file_size_bytes: Mapped[int] = mapped_column(Integer, nullable=False)
    storage_object_key: Mapped[str] = mapped_column(String(255), nullable=False)
    sha256_hash: Mapped[str] = mapped_column(String(64), nullable=False, index=True)
    category: Mapped[str] = mapped_column(String(50), nullable=False)
    description: Mapped[str] = mapped_column(Text, nullable=False, default="")
    sealed_at_utc: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, default=_utc_now
    )

    user: Mapped["VaultUser"] = relationship(back_populates="evidences")


class ChronologyEntry(Base):
    __tablename__ = "chronology_entries"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=_uuid_str)
    user_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("vault_users.id", ondelete="CASCADE"), nullable=False, index=True
    )
    incident_date: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    location_text: Mapped[str] = mapped_column(String(255), nullable=False)
    perpetrator_label: Mapped[str | None] = mapped_column(String(180), nullable=True)
    category: Mapped[str] = mapped_column(String(50), nullable=False)
    title: Mapped[str] = mapped_column(String(180), nullable=False)
    narrative: Mapped[str] = mapped_column(Text, nullable=False)
    linked_evidence_id: Mapped[str | None] = mapped_column(
        String(36), ForeignKey("evidences.id", ondelete="SET NULL"), nullable=True
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, default=_utc_now
    )

    user: Mapped["VaultUser"] = relationship(back_populates="chronology_entries")


class SupportDirectory(Base):
    __tablename__ = "support_directories"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=_uuid_str)
    organization_name: Mapped[str] = mapped_column(String(180), nullable=False)
    service_type: Mapped[str] = mapped_column(String(60), nullable=False)
    province: Mapped[str] = mapped_column(String(100), nullable=False)
    city: Mapped[str] = mapped_column(String(100), nullable=False)
    contact_phone: Mapped[str] = mapped_column(String(50), nullable=False)
    contact_url: Mapped[str] = mapped_column(String(255), nullable=False)
    operating_hours: Mapped[str] = mapped_column(String(100), nullable=False)
    description: Mapped[str] = mapped_column(Text, nullable=False, default="")
    is_verified: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)
