from collections.abc import AsyncGenerator
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from slowapi import _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded
from sqlalchemy import select

from app.api.v1.router import api_router
from app.core.config import get_settings
from app.core.database import AsyncSessionLocal, Base, engine
from app.core.rate_limit import limiter
from app.core.security import hash_pin
from app.models.vault import AccessCode, SupportDirectory, VaultUser

DEFAULT_SUPPORT_ORGS = [
    {
        "organization_name": "SAPA 129 (KemenPPPA)",
        "service_type": "Darurat",
        "province": "Nasional",
        "city": "Seluruh Indonesia",
        "contact_phone": "129 / 08111-129-129",
        "contact_url": "https://kemenpppa.go.id",
        "operating_hours": "24 Jam",
        "description": "Layanan Sahabat Perempuan dan Anak resmi Kementerian PPPA untuk pengaduan cepat dan rujukan darurat.",
    },
    {
        "organization_name": "Komnas Perempuan",
        "service_type": "Bantuan Hukum",
        "province": "Nasional",
        "city": "Jakarta Pusat",
        "contact_phone": "(021) 3903963",
        "contact_url": "https://komnasperempuan.go.id",
        "operating_hours": "Senin-Jumat 09.00-16.00 WIB",
        "description": "Unit pengaduan dan rujukan nasional bagi penyintas kekerasan berbasis gender.",
    },
    {
        "organization_name": "SAFEnet (Aduan KBGO)",
        "service_type": "KBGO",
        "province": "Nasional",
        "city": "Seluruh Indonesia",
        "contact_phone": "Formulir Daring",
        "contact_url": "https://aduan.safenet.or.id",
        "operating_hours": "Daring 24 Jam",
        "description": "Pendampingan khusus kasus Kekerasan Berbasis Gender Online dan keamanan digital.",
    },
    {
        "organization_name": "LBH APIK Jakarta",
        "service_type": "Bantuan Hukum",
        "province": "DKI Jakarta",
        "city": "Jakarta Timur",
        "contact_phone": "0813-8882-2669",
        "contact_url": "https://lbhapik.org",
        "operating_hours": "Senin-Jumat 09.00-17.00 WIB",
        "description": "Lembaga Bantuan Hukum yang menyediakan konsultasi dan pendampingan hukum gratis bagi perempuan penyintas.",
    },
    {
        "organization_name": "UPTD PPA Jawa Tengah",
        "service_type": "Psikologis",
        "province": "Jawa Tengah",
        "city": "Semarang",
        "contact_phone": "(024) 76632519",
        "contact_url": "https://dp3ap2kb.jatengprov.go.id",
        "operating_hours": "Senin-Jumat 08.00-15.30 WIB",
        "description": "Unit Pelaksana Teknis Daerah Perlindungan Perempuan dan Anak untuk layanan konseling dan rumah aman.",
    },
]

DEFAULT_ACCESS_CODES = [
    ("SAPA129", "SAPA 129 (KemenPPPA)"),
    ("LBHAPIK", "LBH APIK Jakarta"),
    ("SAFENET", "SAFEnet (Aduan KBGO)"),
    ("UPTDPPA", "UPTD PPA Jawa Tengah"),
    ("SEVENTX2026", "Evaluasi SEVENT X"),
]


async def _seed_initial_data() -> None:
    async with AsyncSessionLocal() as session:
        existing_orgs_res = await session.execute(select(SupportDirectory))
        existing_orgs = list(existing_orgs_res.scalars().all())
        if not existing_orgs:
            for item in DEFAULT_SUPPORT_ORGS:
                org = SupportDirectory(**item, is_verified=True)
                session.add(org)
                existing_orgs.append(org)
            await session.flush()

        org_by_name = {org.organization_name: org for org in existing_orgs}
        lbh_apik = org_by_name.get("LBH APIK Jakarta")

        for code_str, issuer in DEFAULT_ACCESS_CODES:
            exists_code = await session.execute(
                select(AccessCode).where(AccessCode.code == code_str)
            )
            if exists_code.scalar_one_or_none() is None:
                linked_org = org_by_name.get(issuer)
                session.add(
                    AccessCode(
                        code=code_str,
                        partner_org_id=linked_org.id if linked_org else None,
                        issued_by=issuer,
                        is_active=True,
                    )
                )

        # 1. Akun Demo Penyintas (SURVIVOR)
        surv_res = await session.execute(
            select(VaultUser).where(VaultUser.alias == "melati-aman")
        )
        if surv_res.scalar_one_or_none() is None:
            session.add(
                VaultUser(
                    alias="melati-aman",
                    role="SURVIVOR",
                    pin_hash=hash_pin("882910"),
                )
            )

        # 2. Akun Demo Staf Mitra (CASE_WORKER — LBH APIK Jakarta)
        mitra_res = await session.execute(
            select(VaultUser).where(VaultUser.email == "advokat@lbhapik.org")
        )
        if mitra_res.scalar_one_or_none() is None:
            session.add(
                VaultUser(
                    alias="Advokat LBH APIK",
                    email="advokat@lbhapik.org",
                    role="CASE_WORKER",
                    partner_org_id=lbh_apik.id if lbh_apik else None,
                    pin_hash=hash_pin("MitraAman2026!"),
                )
            )

        # 3. Akun Demo Admin Zero-Knowledge (SYSTEM_ADMIN)
        admin_res = await session.execute(
            select(VaultUser).where(VaultUser.email == "admin@samarsafe.id")
        )
        if admin_res.scalar_one_or_none() is None:
            session.add(
                VaultUser(
                    alias="Admin SamarSafe",
                    email="admin@samarsafe.id",
                    role="SYSTEM_ADMIN",
                    pin_hash=hash_pin("AdminAman2026!"),
                )
            )

        await session.commit()


@asynccontextmanager
async def lifespan(_app: FastAPI) -> AsyncGenerator[None, None]:
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    await _seed_initial_data()
    yield


settings = get_settings()

app = FastAPI(
    title=settings.app_name,
    version="2.0.0",
    description="Zero-Trace Encrypted Evidence Vault & Consent-Based Legal Support Router API (SEVENT X)",
    lifespan=lifespan,
)

app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=False,
    allow_methods=["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type"],
)

app.include_router(api_router, prefix="/api/v1")


@app.get("/health", tags=["Health"])
async def health_check() -> dict[str, str]:
    return {"status": "ok", "service": "samarsafe-api"}
