import asyncio
import json
from collections.abc import Coroutine
from typing import TypeVar

import httpx

from app.core.config import Settings
from app.services.jev_service import (
    JevCircuitBreaker,
    JevTriageService,
    PartnerCandidate,
    scrub_pii,
)

T = TypeVar("T")


def _run_coro(coro: Coroutine[object, object, T]) -> T:
    with asyncio.Runner(loop_factory=asyncio.SelectorEventLoop) as runner:
        return runner.run(coro)

SAMPLE_PARTNERS = [
    PartnerCandidate(id="org-1", organization_name="SAPA 129 (KemenPPPA)", service_type="Darurat"),
    PartnerCandidate(id="org-2", organization_name="SAFEnet (Aduan KBGO)", service_type="KBGO"),
    PartnerCandidate(id="org-3", organization_name="LBH APIK Jakarta", service_type="Bantuan Hukum"),
    PartnerCandidate(id="org-4", organization_name="UPTD PPA Jawa Tengah", service_type="Psikologis"),
]


def _make_settings(**overrides: object) -> Settings:
    base: dict[str, object] = {
        "jev_enabled": True,
        "openrouter_api_key": "sk-or-test-key",
        "jev_model": "typesafe/jev-1.14",
        "jev_endpoint": "https://openrouter.ai/api/alpha/decisions",
        "jev_timeout_ms": 2000,
        "jev_retries": 1,
        "jev_breaker_failures": 3,
        "jev_breaker_cooldown_s": 600,
    }
    base.update(overrides)
    return Settings(**base)


def test_pii_scrubber_redacts_indonesian_pii() -> None:
    raw = (
        "Pelaku menghubungi 0812-3456-7890 dan +6281398765432, kirim email ke "
        "korban@example.com, sebar NIK 3174012345678901 di https://contoh.id/foto via @akunpalsu."
    )
    scrubbed, count = scrub_pii(raw)
    assert count == 6
    assert "0812" not in scrubbed
    assert "62813" not in scrubbed
    assert "korban@example.com" not in scrubbed
    assert "3174012345678901" not in scrubbed
    assert "https://contoh.id" not in scrubbed
    assert "@akunpalsu" not in scrubbed
    assert "[NOMOR_DISAMARKAN]" in scrubbed
    assert "[EMAIL_DISAMARKAN]" in scrubbed
    assert "[ANGKA_SENSITIF_DISAMARKAN]" in scrubbed
    assert "[TAUTAN_DISAMARKAN]" in scrubbed
    assert "[AKUN_DISAMARKAN]" in scrubbed


def test_no_external_call_without_explicit_consent() -> None:
    called = False

    def _handler(_request: httpx.Request) -> httpx.Response:
        nonlocal called
        called = True
        return httpx.Response(200, json={"decision": "HIGH_KBGO"})

    service = JevTriageService(
        settings=_make_settings(),
        transport=httpx.MockTransport(_handler),
    )

    decision = _run_coro(
        service.recommend(
            summary_text="Ada ancaman penyebaran foto pribadi di WhatsApp.",
            selected_category="KBGO / Digital",
            is_immediate_danger=False,
            consent_external_ai=False,
            partners=SAMPLE_PARTNERS,
        )
    )

    assert called is False
    assert decision.source == "local_privacy_mode"
    assert decision.recommended_category == "KBGO / Digital"
    assert decision.recommended_partner_id == "org-2"


def test_jev_ai_success_with_scrubbed_payload_and_danger_override() -> None:
    captured_bodies: list[dict[str, object]] = []

    def _handler(request: httpx.Request) -> httpx.Response:
        body = json.loads(request.content.decode("utf-8"))
        captured_bodies.append(body)
        return httpx.Response(200, json={"decision": "HIGH_KBGO"})

    service = JevTriageService(
        settings=_make_settings(),
        transport=httpx.MockTransport(_handler),
    )

    decision = _run_coro(
        service.recommend(
            summary_text="Dia ancam sebar foto via 081299887766 dan email saya@mail.id",
            selected_category=None,
            is_immediate_danger=False,
            consent_external_ai=True,
            partners=SAMPLE_PARTNERS,
        )
    )

    assert len(captured_bodies) == 1
    sent_input = str(captured_bodies[0]["input"])
    assert "081299887766" not in sent_input
    assert "saya@mail.id" not in sent_input
    assert "[NOMOR_DISAMARKAN]" in sent_input
    assert "[EMAIL_DISAMARKAN]" in sent_input
    assert captured_bodies[0]["model"] == "typesafe/jev-1.14"
    assert decision.source == "jev_ai"
    assert decision.urgency == "HIGH"
    assert decision.recommended_partner_name == "SAFEnet (Aduan KBGO)"
    assert decision.pii_redacted_count == 2

    # Safety override: immediate danger must never be downgraded below CRITICAL
    urgent_decision = _run_coro(
        service.recommend(
            summary_text="Pelaku ada di depan rumah sambil mengancam.",
            selected_category="KDRT / Fisik",
            is_immediate_danger=True,
            consent_external_ai=True,
            partners=SAMPLE_PARTNERS,
        )
    )
    assert urgent_decision.source == "jev_ai"
    assert urgent_decision.urgency == "CRITICAL"
    assert urgent_decision.immediate_danger_suggested is True


def test_jev_retry_and_circuit_breaker_proposal_4_2() -> None:
    now = [1000.0]
    http_calls = [0]
    should_fail = [True]

    def _handler(_request: httpx.Request) -> httpx.Response:
        http_calls[0] += 1
        if should_fail[0]:
            raise httpx.ReadTimeout("Simulated 2s timeout")
        return httpx.Response(200, json={"decision": "HIGH_FISIK"})

    breaker = JevCircuitBreaker(
        failure_threshold=3,
        cooldown_seconds=600,
        clock=lambda: now[0],
    )
    service = JevTriageService(
        settings=_make_settings(),
        breaker=breaker,
        transport=httpx.MockTransport(_handler),
    )

    # 3 consecutive failed requests (each does 1 initial + 1 retry = 2 HTTP calls -> 6 total)
    for _ in range(3):
        res = _run_coro(
            service.recommend(
                summary_text="Pelaku menarik lengan secara paksa di area parkir.",
                selected_category="KDRT / Fisik",
                is_immediate_danger=False,
                consent_external_ai=True,
                partners=SAMPLE_PARTNERS,
            )
        )
        assert res.source == "fallback_local"

    assert http_calls[0] == 6
    assert breaker.is_open is True

    # 4th request during 600s cooldown must NOT touch network at all
    res_during_cooldown = _run_coro(
        service.recommend(
            summary_text="Pelaku memukul dan mengancam.",
            selected_category="KDRT / Fisik",
            is_immediate_danger=False,
            consent_external_ai=True,
            partners=SAMPLE_PARTNERS,
        )
    )
    assert res_during_cooldown.source == "fallback_local"
    assert http_calls[0] == 6

    # Advance clock past 600s cooldown -> breaker resets and JEV succeeds
    now[0] += 601.0
    should_fail[0] = False
    res_after_cooldown = _run_coro(
        service.recommend(
            summary_text="Pelaku memukul lengan kanan hingga memar.",
            selected_category="KDRT / Fisik",
            is_immediate_danger=False,
            consent_external_ai=True,
            partners=SAMPLE_PARTNERS,
        )
    )
    assert res_after_cooldown.source == "jev_ai"
    assert res_after_cooldown.recommended_category == "KDRT / Fisik"
    assert http_calls[0] == 7
    assert breaker.is_open is False
