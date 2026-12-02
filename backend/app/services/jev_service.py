"""Privacy-preserving JEV Decision AI Triage Service with Circuit Breaker.

Security & Privacy Guarantees:
1. Never receives or accesses encrypted evidence files, filenames, hashes, or user identities.
2. Automatically redacts Indonesian PII (phone numbers, emails, NIK/bank digits, URLs, handles)
   before any outbound call.
3. Enforces Proposal 4.2 resilience: strict timeout (default 2000ms), bounded retries (default 1),
   and a circuit breaker (default 3 consecutive failures -> 600s cooldown) with instant
   deterministic local fallback so survivor workflows never block or fail.
"""

from __future__ import annotations

import logging
import re
import time
from collections.abc import Callable
from dataclasses import dataclass
from typing import Any, Literal

import httpx

from app.core.config import Settings, get_settings

logger = logging.getLogger("silentra.jev_triage")

TriageUrgency = Literal["CRITICAL", "HIGH", "MEDIUM", "LOW"]
TriageCategory = Literal[
    "KDRT / Fisik",
    "Kekerasan Seksual",
    "KBGO / Digital",
    "Psikis / Ekonomi",
]
TriageEngineSource = Literal["jev_ai", "local_privacy_mode", "fallback_local"]

_VALID_URGENCIES: set[str] = {"CRITICAL", "HIGH", "MEDIUM", "LOW"}
_VALID_CATEGORIES: set[str] = {
    "KDRT / Fisik",
    "Kekerasan Seksual",
    "KBGO / Digital",
    "Psikis / Ekonomi",
}

# Compiled PII patterns for server-side scrubbing before any external API call
_EMAIL_RE = re.compile(r"\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b")
_URL_RE = re.compile(r"https?://\S+|www\.\S+", re.IGNORECASE)
_HANDLE_RE = re.compile(r"(?<!\w)@[A-Za-z0-9_.]{2,32}\b")
_PHONE_RE = re.compile(r"(?<!\d)(?:\+62|62|0)[\s.-]?8\d{2}[\s.-]?\d{3,4}[\s.-]?\d{3,5}(?!\d)")
_LONG_DIGITS_RE = re.compile(r"(?<!\d)\d{10,18}(?!\d)")


def scrub_pii(raw_text: str, max_chars: int = 600) -> tuple[str, int]:
    """Strip common PII patterns and cap length before external AI transmission."""
    text = raw_text.strip()
    redactions = 0

    for pattern, token in (
        (_EMAIL_RE, "[EMAIL_DISAMARKAN]"),
        (_URL_RE, "[TAUTAN_DISAMARKAN]"),
        (_HANDLE_RE, "[AKUN_DISAMARKAN]"),
        (_PHONE_RE, "[NOMOR_DISAMARKAN]"),
        (_LONG_DIGITS_RE, "[ANGKA_SENSITIF_DISAMARKAN]"),
    ):
        text, count = pattern.subn(token, text)
        redactions += count

    # Collapse excessive whitespace and cap length
    text = re.sub(r"\s+", " ", text).strip()
    if len(text) > max_chars:
        text = text[:max_chars].rstrip()
    return text, redactions


@dataclass
class PartnerCandidate:
    id: str
    organization_name: str
    service_type: str


@dataclass
class TriageDecision:
    urgency: TriageUrgency
    recommended_category: TriageCategory
    recommended_partner_id: str | None
    recommended_partner_name: str
    recommended_service_type: str
    rationale: str
    first_step_guidance: str
    source: TriageEngineSource
    pii_redacted_count: int
    immediate_danger_suggested: bool


class JevCircuitBreaker:
    """In-memory circuit breaker: N consecutive failures -> cooldown window."""

    def __init__(
        self,
        *,
        failure_threshold: int = 3,
        cooldown_seconds: int = 600,
        clock: Callable[[], float] = time.monotonic,
    ) -> None:
        self._failure_threshold = max(1, failure_threshold)
        self._cooldown_seconds = max(1, cooldown_seconds)
        self._clock = clock
        self._consecutive_failures = 0
        self._opened_until = 0.0

    @property
    def is_open(self) -> bool:
        return self._clock() < self._opened_until

    @property
    def consecutive_failures(self) -> int:
        return self._consecutive_failures

    def can_execute(self) -> bool:
        now = self._clock()
        if now < self._opened_until:
            return False
        if self._opened_until > 0.0 and now >= self._opened_until:
            # Cooldown elapsed -> allow half-open probe
            self._opened_until = 0.0
            self._consecutive_failures = 0
        return True

    def record_success(self) -> None:
        self._consecutive_failures = 0
        self._opened_until = 0.0

    def record_failure(self) -> None:
        self._consecutive_failures += 1
        if self._consecutive_failures >= self._failure_threshold:
            self._opened_until = self._clock() + self._cooldown_seconds
            logger.warning(
                "JEV circuit breaker OPEN for %ds after %d consecutive failures.",
                self._cooldown_seconds,
                self._consecutive_failures,
            )


def _pick_partner(
    partners: list[PartnerCandidate],
    preferred_service_types: list[str],
    name_hints: list[str] | None = None,
) -> PartnerCandidate | None:
    if not partners:
        return None
    if name_hints:
        for hint in name_hints:
            h_low = hint.lower()
            for org in partners:
                if h_low in org.organization_name.lower():
                    return org
    for st in preferred_service_types:
        st_low = st.lower()
        for org in partners:
            if org.service_type.lower() == st_low:
                return org
    return partners[0]


def deterministic_local_triage(
    *,
    summary_text: str,
    selected_category: str | None,
    is_immediate_danger: bool,
    partners: list[PartnerCandidate],
    pii_redacted_count: int,
    source: TriageEngineSource,
) -> TriageDecision:
    """Fast, deterministic Indonesian KBG/KBGO triage engine (zero external calls)."""
    low = summary_text.lower()

    kbgo_hits = any(
        kw in low
        for kw in (
            "foto",
            "video",
            "sebar",
            "medsos",
            "instagram",
            "whatsapp",
            "wa ",
            "dm ",
            "akun palsu",
            "doxing",
            "kbgo",
            "siber",
            "online",
            "daring",
            "rekaman",
            "kuntit",
            "stalking",
        )
    )
    sexual_hits = any(
        kw in low
        for kw in ("seksual", "perkosa", "paksa berhubungan", "pelecehan", "intimate", "tpks")
    )
    physical_hits = any(
        kw in low
        for kw in ("pukul", "tampar", "memar", "luka", "fisik", "cekik", "kdrt", "tarik", "dorong")
    )
    financial_hits = any(
        kw in low
        for kw in ("transfer", "uang", "finansial", "ekonomi", "rekening", "peras", "gaji", "utang")
    )
    critical_hits = is_immediate_danger or any(
        kw in low
        for kw in (
            "sekarang",
            "malam ini",
            "hari ini",
            "bunuh",
            "senjata",
            "di depan rumah",
            "di kos",
            "mengancam nyawa",
            "sedang mengejar",
            "darurat",
        )
    )

    # Determine category
    if kbgo_hits:
        category: TriageCategory = "KBGO / Digital"
    elif sexual_hits:
        category = "Kekerasan Seksual"
    elif physical_hits:
        category = "KDRT / Fisik"
    elif financial_hits:
        category = "Psikis / Ekonomi"
    elif selected_category in _VALID_CATEGORIES:
        category = selected_category  # type: ignore[assignment]
    else:
        category = "Psikis / Ekonomi"

    # Determine urgency
    if critical_hits:
        urgency: TriageUrgency = "CRITICAL"
    elif physical_hits or sexual_hits or ("ancam" in low and kbgo_hits):
        urgency = "HIGH"
    elif kbgo_hits or financial_hits or "ancam" in low or "intimidasi" in low:
        urgency = "MEDIUM"
    else:
        urgency = "LOW"

    # Match best verified partner
    if urgency == "CRITICAL":
        partner = _pick_partner(
            partners,
            ["Darurat", "Bantuan Hukum", "KBGO"],
            name_hints=["SAPA 129", "LBH APIK"],
        )
        rationale = (
            "Terdeteksi indikasi ancaman langsung atau risiko keselamatan mendesak. "
            "Prioritaskan keselamatan fisik dan hubungi layanan darurat 24 jam segera."
        )
        guidance = (
            "Cari lokasi aman terdekat, hubungi SAPA 129 / Polri 110, dan simpan bukti tanpa menghapus pesan asli."
        )
    elif category == "KBGO / Digital":
        partner = _pick_partner(
            partners,
            ["KBGO", "Bantuan Hukum"],
            name_hints=["SAFEnet", "LBH APIK"],
        )
        rationale = (
            "Situasi mengarah pada Kekerasan Berbasis Gender Online (KBGO) yang memerlukan "
            "pendampingan keamanan digital serta langkah pencegahan penyebaran konten."
        )
        guidance = (
            "Aktifkan autentikasi dua langkah (2FA), simpan tangkapan layar asli di Brankas Bukti, lalu ajukan rujukan ke SAFEnet."
        )
    elif category in ("KDRT / Fisik", "Kekerasan Seksual"):
        partner = _pick_partner(
            partners,
            ["Bantuan Hukum", "Psikologis", "Darurat"],
            name_hints=["LBH APIK", "Komnas Perempuan", "UPTD PPA"],
        )
        rationale = (
            "Kasus kekerasan fisik atau seksual memerlukan pendampingan hukum resmi "
            "serta dokumentasi medis/kronologi yang utuh sesuai UU TPKS."
        )
        guidance = (
            "Dokumentasikan bukti medis/visum awal bila ada, lengkapi kronologi bertahap, lalu kirim rujukan terotorisasi ke LBH APIK."
        )
    else:
        partner = _pick_partner(
            partners,
            ["Psikologis", "Bantuan Hukum"],
            name_hints=["UPTD PPA", "LBH APIK"],
        )
        rationale = (
            "Situasi menunjukkan tekanan psikis atau ekonomi yang membutuhkan ruang aman, "
            "konseling pemulihan, dan arahan perlindungan hak secara bertahap."
        )
        guidance = (
            "Catat pola kejadian serta bukti mutasi/pesan di brankas, lalu jadwalkan konsultasi dengan pendamping UPTD PPA."
        )

    return TriageDecision(
        urgency=urgency,
        recommended_category=category,
        recommended_partner_id=partner.id if partner else None,
        recommended_partner_name=partner.organization_name if partner else "SAPA 129 (KemenPPPA)",
        recommended_service_type=partner.service_type if partner else "Darurat",
        rationale=rationale,
        first_step_guidance=guidance,
        source=source,
        pii_redacted_count=pii_redacted_count,
        immediate_danger_suggested=(urgency == "CRITICAL"),
    )


def _extract_jev_choice(payload: dict[str, Any]) -> tuple[str | None, str | None, str | None]:
    """Parse flexible decision shapes returned by OpenRouter alpha decisions endpoint."""
    # Common decision API shapes:
    # 1) {"decision": "KBGO_HIGH"} or {"choice": "..."} or {"output": {...}}
    # 2) {"choices": [{"decision": "...", "message": {"content": "..."}}]}
    direct_decision = payload.get("decision") or payload.get("choice") or payload.get("label")
    rationale = payload.get("rationale") or payload.get("reason")
    if isinstance(direct_decision, str):
        return direct_decision.strip(), None, rationale if isinstance(rationale, str) else None

    if isinstance(direct_decision, dict):
        return (
            str(direct_decision.get("category") or "").strip() or None,
            str(direct_decision.get("urgency") or "").strip() or None,
            str(direct_decision.get("rationale") or "").strip() or None,
        )

    choices = payload.get("choices")
    if isinstance(choices, list) and choices:
        first = choices[0]
        if isinstance(first, dict):
            val = first.get("decision") or first.get("choice") or first.get("label")
            if isinstance(val, str):
                return val.strip(), None, None
            msg = first.get("message")
            if isinstance(msg, dict) and isinstance(msg.get("content"), str):
                return msg["content"].strip(), None, None

    return None, None, None


class JevTriageService:
    """Orchestrates consent-gated, PII-scrubbed JEV AI decisions with circuit breaker."""

    def __init__(
        self,
        *,
        settings: Settings | None = None,
        breaker: JevCircuitBreaker | None = None,
        transport: httpx.AsyncBaseTransport | None = None,
    ) -> None:
        self._settings = settings or get_settings()
        self._breaker = breaker or JevCircuitBreaker(
            failure_threshold=self._settings.jev_breaker_failures,
            cooldown_seconds=self._settings.jev_breaker_cooldown_s,
        )
        self._transport = transport

    @property
    def breaker(self) -> JevCircuitBreaker:
        return self._breaker

    async def recommend(
        self,
        *,
        summary_text: str,
        selected_category: str | None,
        is_immediate_danger: bool,
        consent_external_ai: bool,
        partners: list[PartnerCandidate],
    ) -> TriageDecision:
        scrubbed_text, redactions = scrub_pii(summary_text)

        # Strict privacy gate: never leave server if user declined, JEV disabled, or no API key
        if (
            not consent_external_ai
            or not self._settings.jev_enabled
            or not self._settings.openrouter_api_key.strip()
        ):
            return deterministic_local_triage(
                summary_text=scrubbed_text,
                selected_category=selected_category,
                is_immediate_danger=is_immediate_danger,
                partners=partners,
                pii_redacted_count=redactions,
                source="local_privacy_mode",
            )

        # Circuit breaker gate
        if not self._breaker.can_execute():
            return deterministic_local_triage(
                summary_text=scrubbed_text,
                selected_category=selected_category,
                is_immediate_danger=is_immediate_danger,
                partners=partners,
                pii_redacted_count=redactions,
                source="fallback_local",
            )

        decision_result = await self._call_jev_with_retry(
            scrubbed_text=scrubbed_text,
            is_immediate_danger=is_immediate_danger,
            partners=partners,
            redactions=redactions,
            selected_category=selected_category,
        )
        if decision_result is not None:
            self._breaker.record_success()
            return decision_result

        self._breaker.record_failure()
        return deterministic_local_triage(
            summary_text=scrubbed_text,
            selected_category=selected_category,
            is_immediate_danger=is_immediate_danger,
            partners=partners,
            pii_redacted_count=redactions,
            source="fallback_local",
        )

    async def _call_jev_with_retry(
        self,
        *,
        scrubbed_text: str,
        is_immediate_danger: bool,
        partners: list[PartnerCandidate],
        redactions: int,
        selected_category: str | None,
    ) -> TriageDecision | None:
        timeout_s = max(0.2, self._settings.jev_timeout_ms / 1000.0)
        max_attempts = 1 + max(0, self._settings.jev_retries)

        # Strict allowlisted decision labels for deterministic mapping
        decision_options = [
            "CRITICAL_DARURAT",
            "HIGH_KBGO",
            "HIGH_FISIK",
            "HIGH_SEKSUAL",
            "MEDIUM_KBGO",
            "MEDIUM_PSIKIS_EKONOMI",
            "LOW_PSIKIS_EKONOMI",
        ]

        request_body = {
            "model": self._settings.jev_model,
            "input": (
                "Klasifikasikan ringkasan situasi anonim penyintas KBG/KBGO berikut ke tepat satu label "
                f"prioritas & kategori. Bahaya fisik langsung saat ini: {'ya' if is_immediate_danger else 'tidak'}. "
                f"Ringkasan anonim: {scrubbed_text}"
            ),
            "options": decision_options,
        }
        headers = {
            "Authorization": f"Bearer {self._settings.openrouter_api_key.strip()}",
            "Content-Type": "application/json",
            "HTTP-Referer": "https://silentra-dev.vercel.app",
            "X-Title": "SILENTRA Privacy-First Triage",
        }

        async with httpx.AsyncClient(
            timeout=timeout_s,
            transport=self._transport,
        ) as client:
            for attempt in range(max_attempts):
                try:
                    resp = await client.post(
                        self._settings.jev_endpoint,
                        json=request_body,
                        headers=headers,
                    )
                    if resp.status_code != 200:
                        logger.warning(
                            "JEV API returned HTTP %d (attempt %d/%d).",
                            resp.status_code,
                            attempt + 1,
                            max_attempts,
                        )
                        continue
                    data = resp.json()
                    if not isinstance(data, dict):
                        continue
                    mapped = self._map_jev_payload(
                        data=data,
                        scrubbed_text=scrubbed_text,
                        selected_category=selected_category,
                        is_immediate_danger=is_immediate_danger,
                        partners=partners,
                        redactions=redactions,
                    )
                    if mapped is not None:
                        return mapped
                except (httpx.TimeoutException, httpx.HTTPError, ValueError) as exc:
                    logger.warning(
                        "JEV API call failed (attempt %d/%d): %s",
                        attempt + 1,
                        max_attempts,
                        type(exc).__name__,
                    )
                    continue
        return None

    def _map_jev_payload(
        self,
        *,
        data: dict[str, Any],
        scrubbed_text: str,
        selected_category: str | None,
        is_immediate_danger: bool,
        partners: list[PartnerCandidate],
        redactions: int,
    ) -> TriageDecision | None:
        raw_choice, raw_urgency, _raw_rationale = _extract_jev_choice(data)
        if not raw_choice:
            return None

        upper = raw_choice.upper()
        base = deterministic_local_triage(
            summary_text=scrubbed_text,
            selected_category=selected_category,
            is_immediate_danger=is_immediate_danger,
            partners=partners,
            pii_redacted_count=redactions,
            source="jev_ai",
        )

        # Map allowlisted JEV decision labels strictly
        label_map: dict[str, tuple[TriageUrgency, TriageCategory]] = {
            "CRITICAL_DARURAT": ("CRITICAL", base.recommended_category),
            "HIGH_KBGO": ("HIGH", "KBGO / Digital"),
            "HIGH_FISIK": ("HIGH", "KDRT / Fisik"),
            "HIGH_SEKSUAL": ("HIGH", "Kekerasan Seksual"),
            "MEDIUM_KBGO": ("MEDIUM", "KBGO / Digital"),
            "MEDIUM_PSIKIS_EKONOMI": ("MEDIUM", "Psikis / Ekonomi"),
            "LOW_PSIKIS_EKONOMI": ("LOW", "Psikis / Ekonomi"),
        }

        matched_urgency: TriageUrgency | None = None
        matched_category: TriageCategory | None = None

        for key, (urg, cat) in label_map.items():
            if key in upper:
                matched_urgency = urg
                matched_category = cat
                break

        if matched_urgency is None and raw_urgency and raw_urgency.upper() in _VALID_URGENCIES:
            matched_urgency = raw_urgency.upper()  # type: ignore[assignment]
        if matched_category is None and raw_choice in _VALID_CATEGORIES:
            matched_category = raw_choice  # type: ignore[assignment]

        if matched_urgency is None and matched_category is None:
            return None

        # Safety override: if user explicitly marked immediate physical danger, never downgrade below CRITICAL
        final_urgency: TriageUrgency = (
            "CRITICAL" if is_immediate_danger else (matched_urgency or base.urgency)
        )
        final_category: TriageCategory = matched_category or base.recommended_category

        # Re-resolve best verified partner using JEV's validated decision
        recomputed = deterministic_local_triage(
            summary_text=scrubbed_text,
            selected_category=final_category,
            is_immediate_danger=(final_urgency == "CRITICAL"),
            partners=partners,
            pii_redacted_count=redactions,
            source="jev_ai",
        )
        return TriageDecision(
            urgency=final_urgency,
            recommended_category=final_category,
            recommended_partner_id=recomputed.recommended_partner_id,
            recommended_partner_name=recomputed.recommended_partner_name,
            recommended_service_type=recomputed.recommended_service_type,
            rationale=recomputed.rationale,
            first_step_guidance=recomputed.first_step_guidance,
            source="jev_ai",
            pii_redacted_count=redactions,
            immediate_danger_suggested=(final_urgency == "CRITICAL"),
        )


_shared_breaker: JevCircuitBreaker | None = None


def get_jev_triage_service() -> JevTriageService:
    global _shared_breaker
    settings = get_settings()
    if _shared_breaker is None:
        _shared_breaker = JevCircuitBreaker(
            failure_threshold=settings.jev_breaker_failures,
            cooldown_seconds=settings.jev_breaker_cooldown_s,
        )
    return JevTriageService(settings=settings, breaker=_shared_breaker)
