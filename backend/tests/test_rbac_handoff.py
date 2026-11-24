import asyncio
from pathlib import Path

import httpx
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine
from sqlalchemy.pool import NullPool

from app.core.database import Base, get_db
from app.core.rate_limit import limiter
from app.core.security import hash_pin
from app.main import app
from app.models.vault import AccessCode, SupportDirectory, VaultUser
from app.services.storage_service import StorageService, get_storage_service


async def _setup_test_app(tmp_path: Path):
    db_file = tmp_path / "test_rbac.db"
    test_engine = create_async_engine(
        f"sqlite+aiosqlite:///{db_file}",
        future=True,
        poolclass=NullPool,
    )
    test_session_maker = async_sessionmaker(
        bind=test_engine, class_=AsyncSession, expire_on_commit=False
    )

    async def _override_get_db():
        async with test_session_maker() as session:
            yield session

    test_storage = StorageService(base_dir=tmp_path / "enc_storage")
    app.dependency_overrides[get_db] = _override_get_db
    app.dependency_overrides[get_storage_service] = lambda: test_storage
    limiter.enabled = False

    async with test_engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    async with test_session_maker() as session:
        lbh = SupportDirectory(
            organization_name="LBH APIK Jakarta",
            service_type="Bantuan Hukum",
            province="DKI Jakarta",
            city="Jakarta Timur",
            contact_phone="0813-8882-2669",
            contact_url="https://lbhapik.org",
            operating_hours="09.00-17.00",
            description="Pendampingan hukum",
            is_verified=True,
        )
        session.add(lbh)
        await session.flush()

        session.add(
            AccessCode(
                code="SEVENTX2026",
                partner_org_id=lbh.id,
                issued_by="SEVENT X",
                is_active=True,
            )
        )
        session.add(
            VaultUser(
                alias="Advokat LBH APIK",
                email="advokat@lbhapik.org",
                role="CASE_WORKER",
                partner_org_id=lbh.id,
                pin_hash=hash_pin("MitraAman2026!"),
            )
        )
        session.add(
            VaultUser(
                alias="Admin SamarSafe",
                email="admin@samarsafe.id",
                role="SYSTEM_ADMIN",
                pin_hash=hash_pin("AdminAman2026!"),
            )
        )
        await session.commit()
        partner_id = lbh.id

    return test_engine, partner_id


def test_zero_knowledge_admin_cannot_access_evidences_or_chronology(
    tmp_path: Path,
) -> None:
    async def _run() -> None:
        test_engine, _ = await _setup_test_app(tmp_path)
        try:
            transport = httpx.ASGITransport(app=app)
            async with httpx.AsyncClient(
                transport=transport, base_url="http://testserver"
            ) as client:
                login = await client.post(
                    "/api/v1/auth/staff-login",
                    json={"email": "admin@samarsafe.id", "password": "AdminAman2026!"},
                )
                assert login.status_code == 200
                admin_token = login.json()["access_token"]
                headers = {"Authorization": f"Bearer {admin_token}"}

                # Admin DILARANG akses bukti, kronologi, maupun kasus mitra
                assert (await client.get("/api/v1/evidence", headers=headers)).status_code == 403
                assert (await client.get("/api/v1/chronology", headers=headers)).status_code == 403
                assert (await client.get("/api/v1/mitra/cases", headers=headers)).status_code == 403

                # Admin BOLEH akses analitik agregat anonim
                analytics = await client.get("/api/v1/admin/analytics", headers=headers)
                assert analytics.status_code == 200
                assert analytics.json()["total_verified_partners"] >= 1
        finally:
            app.dependency_overrides.clear()
            limiter.enabled = True
            await test_engine.dispose()

    asyncio.run(_run())


def test_consent_based_handoff_and_instant_revocation(tmp_path: Path) -> None:
    async def _run() -> None:
        test_engine, partner_id = await _setup_test_app(tmp_path)
        try:
            transport = httpx.ASGITransport(app=app)
            async with httpx.AsyncClient(
                transport=transport, base_url="http://testserver"
            ) as client:
                # 1. Registrasi gagal tanpa kode rujukan valid
                bad_reg = await client.post(
                    "/api/v1/auth/register",
                    json={
                        "access_code": "KODEPALSU",
                        "alias": "penyintas-1",
                        "pin": "Rahasia123!",
                    },
                )
                assert bad_reg.status_code == 403

                # 2. Registrasi berhasil dengan kode rujukan valid + terima recovery_key
                reg = await client.post(
                    "/api/v1/auth/register",
                    json={
                        "access_code": "SEVENTX2026",
                        "alias": "penyintas-1",
                        "pin": "Rahasia123!",
                    },
                )
                assert reg.status_code == 201
                reg_body = reg.json()
                assert reg_body["recovery_key"] is not None
                surv_headers = {"Authorization": f"Bearer {reg_body['access_token']}"}

                # 3. Unggah 2 bukti: hanya ev1 yang dibagikan ke mitra
                ev1 = await client.post(
                    "/api/v1/evidence/upload",
                    headers=surv_headers,
                    files={"file": ("bukti_dibagikan.txt", b"isi bukti 1", "text/plain")},
                    data={"category": "KBGO", "description": "Bukti 1"},
                )
                ev2 = await client.post(
                    "/api/v1/evidence/upload",
                    headers=surv_headers,
                    files={"file": ("bukti_pribadi.txt", b"isi bukti 2", "text/plain")},
                    data={"category": "Verbal", "description": "Bukti 2"},
                )
                assert ev1.status_code == 201 and ev2.status_code == 201
                ev1_id = ev1.json()["id"]
                ev2_id = ev2.json()["id"]

                # 4. Ajukan pendampingan ke LBH APIK hanya dengan ev1
                handoff = await client.post(
                    "/api/v1/vault/handoff",
                    headers=surv_headers,
                    json={
                        "partner_org_id": partner_id,
                        "shared_evidence_ids": [ev1_id],
                        "include_chronology": True,
                        "survivor_note": "Mohon pendampingan hukum.",
                    },
                )
                assert handoff.status_code == 201
                handoff_id = handoff.json()["id"]

                # 5. Staf Mitra login & memeriksa kasus
                mitra_login = await client.post(
                    "/api/v1/auth/staff-login",
                    json={
                        "email": "advokat@lbhapik.org",
                        "password": "MitraAman2026!",
                    },
                )
                assert mitra_login.status_code == 200
                mitra_headers = {
                    "Authorization": f"Bearer {mitra_login.json()['access_token']}"
                }

                detail = await client.get(
                    f"/api/v1/mitra/cases/{handoff_id}", headers=mitra_headers
                )
                assert detail.status_code == 200
                shared_ids = [ev["id"] for ev in detail.json()["shared_evidences"]]
                assert shared_ids == [ev1_id]
                assert ev2_id not in shared_ids

                # Preview ev1 diizinkan, ev2 ditolak (403)
                assert (
                    await client.get(
                        f"/api/v1/mitra/cases/{handoff_id}/evidence/{ev1_id}/preview",
                        headers=mitra_headers,
                    )
                ).status_code == 200
                assert (
                    await client.get(
                        f"/api/v1/mitra/cases/{handoff_id}/evidence/{ev2_id}/preview",
                        headers=mitra_headers,
                    )
                ).status_code == 403

                # Mitra memperbarui status
                upd = await client.patch(
                    f"/api/v1/mitra/cases/{handoff_id}/status",
                    headers=mitra_headers,
                    json={"status": "IN_REVIEW"},
                )
                assert upd.status_code == 200
                assert upd.json()["status"] == "IN_REVIEW"

                # 6. Penyintas mencabut akses lembaga -> akses mitra langsung diblokir (403)
                revoked = await client.post(
                    f"/api/v1/vault/handoff/{handoff_id}/revoke",
                    headers=surv_headers,
                )
                assert revoked.status_code == 200
                assert revoked.json()["status"] == "REVOKED_BY_USER"

                assert (
                    await client.get(
                        f"/api/v1/mitra/cases/{handoff_id}", headers=mitra_headers
                    )
                ).status_code == 403
                assert (
                    await client.get(
                        f"/api/v1/mitra/cases/{handoff_id}/evidence/{ev1_id}/preview",
                        headers=mitra_headers,
                    )
                ).status_code == 403
                remaining = (
                    await client.get("/api/v1/mitra/cases", headers=mitra_headers)
                ).json()
                assert all(c["id"] != handoff_id for c in remaining)
        finally:
            app.dependency_overrides.clear()
            limiter.enabled = True
            await test_engine.dispose()

    asyncio.run(_run())
