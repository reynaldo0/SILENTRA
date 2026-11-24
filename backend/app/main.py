from collections.abc import AsyncGenerator
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded
from slowapi.util import get_remote_address
from sqlalchemy import select

from app.api.v1.router import api_router
from app.core.config import get_settings
from app.core.database import AsyncSessionLocal, Base, engine
from app.core.security import hash_pin
from app.models.vault import SupportDirectory, VaultUser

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


async def _seed_initial_data() -> None:
    async with AsyncSessionLocal() as session:
        existing_org = await session.execute(select(SupportDirectory).limit(1))
        if existing_org.scalar_one_or_none() is None:
            for item in DEFAULT_SUPPORT_ORGS:
                session.add(SupportDirectory(**item, is_verified=True))

        existing_demo = await session.execute(
            select(VaultUser).where(VaultUser.alias == "Pengguna Anonim")
        )
        if existing_demo.scalar_one_or_none() is None:
            session.add(
                VaultUser(alias="Pengguna Anonim", pin_hash=hash_pin("882910"))
            )

        await session.commit()


@asynccontextmanager
async def lifespan(_app: FastAPI) -> AsyncGenerator[None, None]:
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    await _seed_initial_data()
    yield


settings = get_settings()
limiter = Limiter(key_func=get_remote_address)

app = FastAPI(
    title=settings.app_name,
    version="1.0.0",
    description="Zero-Trace Encrypted Evidence Vault & Legal Support Router API (SEVENT X)",
    lifespan=lifespan,
)

app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=False,
    allow_methods=["GET", "POST", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type"],
)

app.include_router(api_router, prefix="/api/v1")


@app.get("/health", tags=["Health"])
async def health_check() -> dict[str, str]:
    return {"status": "ok", "service": "samarsafe-api"}
