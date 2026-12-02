from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field

UserRole = Literal["SURVIVOR", "CASE_WORKER", "SYSTEM_ADMIN"]
CaseStatus = Literal[
    "SUBMITTED",
    "IN_REVIEW",
    "COUNSELING",
    "LEGAL_ACTION",
    "CLOSED",
    "REVOKED_BY_USER",
]
MitraUpdatableStatus = Literal["IN_REVIEW", "COUNSELING", "LEGAL_ACTION", "CLOSED"]


class AuthRegisterRequest(BaseModel):
    access_code: str = Field(..., min_length=4, max_length=48)
    alias: str = Field(..., min_length=3, max_length=64)
    pin: str = Field(..., min_length=8, max_length=128)


class AuthUnlockRequest(BaseModel):
    alias: str = Field(..., min_length=3, max_length=64)
    pin: str = Field(..., min_length=6, max_length=128)


class StaffLoginRequest(BaseModel):
    email: str = Field(..., min_length=5, max_length=180)
    password: str = Field(..., min_length=8, max_length=128)


class AuthTokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    alias: str
    role: UserRole = "SURVIVOR"
    partner_org_id: str | None = None
    partner_org_name: str | None = None
    recovery_key: str | None = None


class EvidenceResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    evidence_code: str
    original_filename: str
    mime_type: str
    file_size_bytes: int
    sha256_hash: str
    category: str
    description: str
    sealed_at_utc: datetime


class ChronologyCreateRequest(BaseModel):
    incident_date: datetime
    location_text: str = Field(..., min_length=2, max_length=255)
    perpetrator_label: str | None = Field(default=None, max_length=180)
    category: str = Field(..., min_length=2, max_length=50)
    title: str = Field(..., min_length=3, max_length=180)
    narrative: str = Field(..., min_length=10, max_length=5000)
    linked_evidence_id: str | None = None


class ChronologyResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    incident_date: datetime
    location_text: str
    perpetrator_label: str | None = None
    category: str
    title: str
    narrative: str
    linked_evidence_id: str | None = None
    created_at: datetime


class DossierExportRequest(BaseModel):
    chronology_ids: list[str] = Field(default_factory=list)
    evidence_ids: list[str] = Field(default_factory=list)
    anonymous_mode: bool = True


class VerifyResponse(BaseModel):
    verified: bool
    status_label: str
    computed_sha256: str
    evidence_code: str | None = None
    original_filename: str | None = None
    sealed_at_utc: datetime | None = None


class SupportOrganizationResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    organization_name: str
    service_type: str
    province: str
    city: str
    contact_phone: str
    contact_url: str
    operating_hours: str
    description: str
    is_verified: bool


class FollowupNoteCreateRequest(BaseModel):
    message: str = Field(..., min_length=2, max_length=2000)


class FollowupNoteResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    handoff_id: str
    sender_role: str
    sender_label: str
    message: str
    created_at: datetime


class CaseHandoffCreateRequest(BaseModel):
    partner_org_id: str = Field(..., min_length=3, max_length=36)
    shared_evidence_ids: list[str] = Field(default_factory=list)
    include_chronology: bool = True
    survivor_note: str = Field(default="", max_length=1500)


class CaseStatusUpdateRequest(BaseModel):
    status: MitraUpdatableStatus


class CaseHandoffResponse(BaseModel):
    id: str
    case_code: str
    partner_org_id: str
    partner_org_name: str
    survivor_alias: str
    status: CaseStatus
    shared_evidence_ids: list[str]
    include_chronology: bool
    survivor_note: str
    created_at: datetime
    updated_at: datetime
    notes: list[FollowupNoteResponse] = Field(default_factory=list)


class MitraCaseDetailResponse(CaseHandoffResponse):
    shared_evidences: list[EvidenceResponse] = Field(default_factory=list)
    chronology_entries: list[ChronologyResponse] = Field(default_factory=list)


class AccessCodeCreateRequest(BaseModel):
    code: str = Field(..., min_length=4, max_length=48)
    partner_org_id: str | None = None
    issued_by: str = Field(default="Admin SamarSafe", min_length=2, max_length=120)


class AccessCodeResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    code: str
    partner_org_id: str | None = None
    issued_by: str
    is_active: bool
    used_count: int
    created_at: datetime


class AdminAnalyticsResponse(BaseModel):
    total_verified_partners: int
    total_active_access_codes: int
    total_handoffs: int
    handoffs_by_status: dict[str, int]
    active_cases_by_partner: dict[str, int]


TriageUrgency = Literal["CRITICAL", "HIGH", "MEDIUM", "LOW"]
TriageCategory = Literal[
    "KDRT / Fisik",
    "Kekerasan Seksual",
    "KBGO / Digital",
    "Psikis / Ekonomi",
]
TriageEngineSource = Literal["jev_ai", "local_privacy_mode", "fallback_local"]


class TriageRecommendRequest(BaseModel):
    summary_text: str = Field(..., min_length=10, max_length=1000)
    selected_category: TriageCategory | None = None
    is_immediate_danger: bool = False
    consent_external_ai: bool = False


class TriageRecommendResponse(BaseModel):
    urgency: TriageUrgency
    recommended_category: TriageCategory
    recommended_partner_id: str | None = None
    recommended_partner_name: str
    recommended_service_type: str
    rationale: str
    first_step_guidance: str
    source: TriageEngineSource
    pii_redacted_count: int = 0
    immediate_danger_suggested: bool = False
