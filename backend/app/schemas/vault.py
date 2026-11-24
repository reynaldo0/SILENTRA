from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class AuthRegisterRequest(BaseModel):
    alias: str = Field(..., min_length=3, max_length=64)
    pin: str = Field(..., min_length=6, max_length=128)


class AuthUnlockRequest(BaseModel):
    pin: str = Field(..., min_length=6, max_length=128)
    alias: str | None = Field(default=None, max_length=64)


class AuthTokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    alias: str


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
