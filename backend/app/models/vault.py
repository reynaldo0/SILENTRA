import uuid
from datetime import UTC, datetime

from sqlalchemy import JSON, Boolean, DateTime, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


def _utc_now() -> datetime:
    return datetime.now(UTC)


def _uuid_str() -> str:
    return str(uuid.uuid4())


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


class VaultUser(Base):
    __tablename__ = "vault_users"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=_uuid_str)
    alias: Mapped[str] = mapped_column(String(64), unique=True, nullable=False, index=True)
    email: Mapped[str | None] = mapped_column(String(180), unique=True, nullable=True, index=True)
    role: Mapped[str] = mapped_column(String(32), nullable=False, default="SURVIVOR", index=True)
    partner_org_id: Mapped[str | None] = mapped_column(
        String(36),
        ForeignKey("support_directories.id", ondelete="SET NULL"),
        nullable=True,
    )
    pin_hash: Mapped[str] = mapped_column(Text, nullable=False)
    recovery_key_hash: Mapped[str | None] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, default=_utc_now
    )

    evidences: Mapped[list["Evidence"]] = relationship(
        back_populates="user", cascade="all, delete-orphan"
    )
    chronology_entries: Mapped[list["ChronologyEntry"]] = relationship(
        back_populates="user", cascade="all, delete-orphan"
    )


class AccessCode(Base):
    __tablename__ = "access_codes"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=_uuid_str)
    code: Mapped[str] = mapped_column(String(48), unique=True, nullable=False, index=True)
    partner_org_id: Mapped[str | None] = mapped_column(
        String(36),
        ForeignKey("support_directories.id", ondelete="SET NULL"),
        nullable=True,
    )
    issued_by: Mapped[str] = mapped_column(String(120), nullable=False, default="SamarSafe")
    is_active: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)
    used_count: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, default=_utc_now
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


class CaseHandoff(Base):
    __tablename__ = "case_handoffs"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=_uuid_str)
    case_code: Mapped[str] = mapped_column(String(32), unique=True, nullable=False, index=True)
    survivor_user_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("vault_users.id", ondelete="CASCADE"), nullable=False, index=True
    )
    partner_org_id: Mapped[str] = mapped_column(
        String(36),
        ForeignKey("support_directories.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    status: Mapped[str] = mapped_column(String(32), nullable=False, default="SUBMITTED", index=True)
    shared_evidence_ids: Mapped[list[str]] = mapped_column(JSON, nullable=False, default=list)
    include_chronology: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)
    survivor_note: Mapped[str] = mapped_column(Text, nullable=False, default="")
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, default=_utc_now
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, default=_utc_now, onupdate=_utc_now
    )

    notes: Mapped[list["FollowupNote"]] = relationship(
        back_populates="handoff",
        cascade="all, delete-orphan",
        order_by="FollowupNote.created_at.asc()",
    )


class FollowupNote(Base):
    __tablename__ = "followup_notes"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=_uuid_str)
    handoff_id: Mapped[str] = mapped_column(
        String(36),
        ForeignKey("case_handoffs.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    sender_role: Mapped[str] = mapped_column(String(32), nullable=False)
    sender_label: Mapped[str] = mapped_column(String(120), nullable=False)
    message: Mapped[str] = mapped_column(Text, nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, default=_utc_now
    )

    handoff: Mapped["CaseHandoff"] = relationship(back_populates="notes")
