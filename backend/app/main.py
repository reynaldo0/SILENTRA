from collections.abc import AsyncGenerator
from contextlib import asynccontextmanager
from datetime import UTC, datetime

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from slowapi import _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded
from sqlalchemy import select, text
from starlette.types import ASGIApp, Message, Receive, Scope, Send

from app.api.v1.router import api_router
from app.core.config import get_settings
from app.core.database import AsyncSessionLocal, Base, engine
from app.core.rate_limit import limiter
from app.core.security import hash_pin
from app.models.vault import (
    AccessCode,
    CaseHandoff,
    ChronologyEntry,
    Evidence,
    FollowupNote,
    SupportDirectory,
    VaultUser,
)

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
        "is_verified": True,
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
        "is_verified": True,
    },
    {
        "organization_name": "SAFEnet (Aduan KBGO)",
        "service_type": "KBGO",
        "province": "Nasional",
        "city": "Seluruh Indonesia",
        "contact_phone": "Formulir Daring",
        "contact_url": "https://aduan.safenet.or.id",
        "operating_hours": "Daring 24 Jam",
        "description": "Pendampingan khusus kasus Kekerasan Berbasis Gender Online, keamanan digital, dan penurunan konten non-konsensual.",
        "is_verified": True,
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
        "is_verified": True,
    },
    {
        "organization_name": "UPTD PPA Jawa Tengah",
        "service_type": "Psikologis",
        "province": "Jawa Tengah",
        "city": "Semarang",
        "contact_phone": "(024) 76632519",
        "contact_url": "https://dp3ap2kb.jatengprov.go.id",
        "operating_hours": "Senin-Jumat 08.00-15.30 WIB",
        "description": "Unit Pelaksana Teknis Daerah Perlindungan Perempuan dan Anak untuk layanan konseling psikologis, mediasi, dan rumah aman.",
        "is_verified": True,
    },
    {
        "organization_name": "Yayasan Pulih Jakarta",
        "service_type": "Psikologis",
        "province": "DKI Jakarta",
        "city": "Jakarta Selatan",
        "contact_phone": "0811-8436-633",
        "contact_url": "https://yayasanpulih.org",
        "operating_hours": "Senin-Sabtu 09.00-17.00 WIB",
        "description": "Layanan konseling psikologis berperspektif pemulihan trauma bagi penyintas kekerasan berbasis gender.",
        "is_verified": False,
    },
]

DEFAULT_ACCESS_CODES = [
    ("SAPA129", "SAPA 129 (KemenPPPA)", 14),
    ("LBHAPIK", "LBH APIK Jakarta", 9),
    ("SAFENET", "SAFEnet (Aduan KBGO)", 11),
    ("UPTDPPA", "UPTD PPA Jawa Tengah", 6),
    ("SEVENTX2026", "Evaluasi SEVENT X", 3),
]


async def _seed_initial_data() -> None:
    async with AsyncSessionLocal() as session:
        existing_orgs_res = await session.execute(select(SupportDirectory))
        existing_orgs = list(existing_orgs_res.scalars().all())
        org_by_name = {org.organization_name: org for org in existing_orgs}

        for item in DEFAULT_SUPPORT_ORGS:
            if item["organization_name"] not in org_by_name:
                org = SupportDirectory(**item)
                session.add(org)
                existing_orgs.append(org)
                org_by_name[org.organization_name] = org
        await session.flush()

        lbh_apik = org_by_name.get("LBH APIK Jakarta")
        safenet = org_by_name.get("SAFEnet (Aduan KBGO)")
        uptd_ppa = org_by_name.get("UPTD PPA Jawa Tengah")

        for code_str, issuer, used_count in DEFAULT_ACCESS_CODES:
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
                        used_count=used_count,
                    )
                )

        # 1. Akun Demo Penyintas Utama (SURVIVOR)
        surv_res = await session.execute(
            select(VaultUser).where(VaultUser.alias == "melati-aman")
        )
        melati = surv_res.scalar_one_or_none()
        if melati is None:
            melati = VaultUser(
                alias="melati-aman",
                role="SURVIVOR",
                pin_hash=hash_pin("882910"),
            )
            session.add(melati)
            await session.flush()

        # 2. Akun Penyintas Kedua (SURVIVOR — agar portal mitra punya beberapa kasus realistis)
        senja_res = await session.execute(
            select(VaultUser).where(VaultUser.alias == "senja-teduh")
        )
        senja = senja_res.scalar_one_or_none()
        if senja is None:
            senja = VaultUser(
                alias="senja-teduh",
                role="SURVIVOR",
                pin_hash=hash_pin("441820"),
            )
            session.add(senja)
            await session.flush()

        # 3. Akun Staf Lembaga Mitra (CASE_WORKER)
        staff_accounts = [
            (
                "Advokat Rina Kartika — LBH APIK",
                "advokat@lbhapik.org",
                lbh_apik.id if lbh_apik else None,
            ),
            (
                "Dimas Pratama — SAFEnet",
                "pendamping@safenet.or.id",
                safenet.id if safenet else None,
            ),
            (
                "Siti Rahmawati — UPTD PPA Jateng",
                "konselor@uptdppa.jatengprov.go.id",
                uptd_ppa.id if uptd_ppa else None,
            ),
        ]
        for alias, email, org_id in staff_accounts:
            res = await session.execute(
                select(VaultUser).where(VaultUser.email == email)
            )
            if res.scalar_one_or_none() is None:
                session.add(
                    VaultUser(
                        alias=alias,
                        email=email,
                        role="CASE_WORKER",
                        partner_org_id=org_id,
                        pin_hash=hash_pin("MitraAman2026!"),
                    )
                )

        # 4. Akun Supervisor / Administrator (SYSTEM_ADMIN)
        admin_res = await session.execute(
            select(VaultUser).where(VaultUser.email == "admin@silentra.id")
        )
        if admin_res.scalar_one_or_none() is None:
            session.add(
                VaultUser(
                    alias="Supervisor SILENTRA",
                    email="admin@silentra.id",
                    role="SYSTEM_ADMIN",
                    pin_hash=hash_pin("AdminAman2026!"),
                )
            )

        await session.flush()

        # 5. Seed Bukti & Kronologi untuk melati-aman (idempotent by evidence_code)
        melati_evidences_spec = [
            {
                "evidence_code": "EVD-2026-0041",
                "original_filename": "Screenshot_WA_Ancaman_24Nov.png",
                "mime_type": "image/png",
                "file_size_bytes": 842190,
                "storage_object_key": "seed/evd-2026-0041.enc",
                "sha256_hash": "9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08",
                "category": "KBGO",
                "description": "Tangkapan layar 6 pesan beruntun berisi ancaman penyebaran foto pribadi ke rekan kerja apabila permintaan bertemu ditolak.",
                "sealed_at_utc": datetime(2026, 11, 24, 7, 22, 14, tzinfo=UTC),
            },
            {
                "evidence_code": "EVD-2026-0042",
                "original_filename": "Rekaman_Telepon_Intimidasi_22Nov.mp3",
                "mime_type": "audio/mpeg",
                "file_size_bytes": 2418900,
                "storage_object_key": "seed/evd-2026-0042.enc",
                "sha256_hash": "4b227777d4dd1fc61c6f884f48641d02b4d121d3fd328cb08b5531fcacdabf8a",
                "category": "Verbal",
                "description": "Rekaman panggilan suara berdurasi 2 menit 14 detik berisi intimidasi verbal dan larangan menceritakan kejadian kepada keluarga.",
                "sealed_at_utc": datetime(2026, 11, 22, 14, 8, 51, tzinfo=UTC),
            },
            {
                "evidence_code": "EVD-2026-0043",
                "original_filename": "Catatan_Medis_Klinik_Tebet_20Nov.pdf",
                "mime_type": "application/pdf",
                "file_size_bytes": 1205440,
                "storage_object_key": "seed/evd-2026-0043.enc",
                "sha256_hash": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
                "category": "Fisik",
                "description": "Salinan catatan pemeriksaan medis awal memar pada lengan kanan atas di Klinik Pratama Tebet.",
                "sealed_at_utc": datetime(2026, 11, 20, 11, 45, 3, tzinfo=UTC),
            },
            {
                "evidence_code": "EVD-2026-0044",
                "original_filename": "Mutasi_Transfer_Paksaan_15Nov.pdf",
                "mime_type": "application/pdf",
                "file_size_bytes": 412880,
                "storage_object_key": "seed/evd-2026-0044.enc",
                "sha256_hash": "7d865e959b2466918c9863afca942d0fb89d7c9ac0c99bafc3749504ded97730",
                "category": "Finansial",
                "description": "Bukti mutasi rekening sebesar Rp 3.500.000 yang ditransfer di bawah tekanan ancaman mempermalukan di tempat kerja.",
                "sealed_at_utc": datetime(2026, 11, 15, 9, 12, 40, tzinfo=UTC),
            },
        ]

        melati_ev_by_code: dict[str, Evidence] = {}
        for spec in melati_evidences_spec:
            ev_res = await session.execute(
                select(Evidence).where(Evidence.evidence_code == spec["evidence_code"])
            )
            ev = ev_res.scalar_one_or_none()
            if ev is None:
                ev = Evidence(user_id=melati.id, **spec)
                session.add(ev)
                await session.flush()
            melati_ev_by_code[spec["evidence_code"]] = ev

        existing_melati_chr = await session.execute(
            select(ChronologyEntry).where(ChronologyEntry.user_id == melati.id)
        )
        if existing_melati_chr.first() is None:
            melati_chronologies = [
                ChronologyEntry(
                    user_id=melati.id,
                    incident_date=datetime(2026, 11, 24, 7, 10, 0, tzinfo=UTC),
                    location_text="Pesan Singkat (WhatsApp)",
                    perpetrator_label="Inisial R (Mantan Pasangan)",
                    category="KBGO",
                    title="Ancaman penyebaran foto pribadi jika menolak bertemu",
                    narrative="Menerima 6 pesan beruntun yang mengancam akan menyebarkan foto pribadi ke rekan kantor apabila permintaan bertemu di luar jam kerja ditolak.",
                    linked_evidence_id=melati_ev_by_code["EVD-2026-0041"].id,
                ),
                ChronologyEntry(
                    user_id=melati.id,
                    incident_date=datetime(2026, 11, 22, 14, 0, 0, tzinfo=UTC),
                    location_text="Panggilan Telepon",
                    perpetrator_label="Inisial R (Mantan Pasangan)",
                    category="Verbal",
                    title="Intimidasi verbal melalui panggilan telepon berulang",
                    narrative="Pelaku menghubungi dari nomor tidak dikenal sebanyak 4 kali dalam 30 menit dan melontarkan ancaman agar tidak menceritakan kejadian kepada keluarga.",
                    linked_evidence_id=melati_ev_by_code["EVD-2026-0042"].id,
                ),
                ChronologyEntry(
                    user_id=melati.id,
                    incident_date=datetime(2026, 11, 20, 9, 30, 0, tzinfo=UTC),
                    location_text="Area Parkir Stasiun Tebet, Jakarta Selatan",
                    perpetrator_label="Inisial R (Mantan Pasangan)",
                    category="Fisik",
                    title="Penarikan paksa lengan kanan saat hendak pulang kerja",
                    narrative="Pelaku menghadang di pintu keluar stasiun dan menarik lengan kanan secara paksa hingga menimbulkan memar. Pemeriksaan dilakukan di Klinik Pratama Tebet dua jam kemudian.",
                    linked_evidence_id=melati_ev_by_code["EVD-2026-0043"].id,
                ),
                ChronologyEntry(
                    user_id=melati.id,
                    incident_date=datetime(2026, 11, 15, 8, 50, 0, tzinfo=UTC),
                    location_text="Aplikasi Mobile Banking & Pesan Singkat",
                    perpetrator_label="Inisial R (Mantan Pasangan)",
                    category="Finansial",
                    title="Pemaksaan transfer dana dengan ancaman intimidasi",
                    narrative="Dipaksa mengirimkan dana Rp 3.500.000 dengan ancaman akan mendatangi tempat kerja dan membuat keributan di hadapan atasan.",
                    linked_evidence_id=melati_ev_by_code["EVD-2026-0044"].id,
                ),
            ]
            session.add_all(melati_chronologies)

        # 6. Seed Bukti & Kronologi untuk senja-teduh
        senja_ev_res = await session.execute(
            select(Evidence).where(Evidence.evidence_code == "EVD-2026-0051")
        )
        senja_ev1 = senja_ev_res.scalar_one_or_none()
        if senja_ev1 is None:
            senja_ev1 = Evidence(
                user_id=senja.id,
                evidence_code="EVD-2026-0051",
                original_filename="Screenshot_DM_Penguntitan_23Nov.png",
                mime_type="image/png",
                file_size_bytes=621400,
                storage_object_key="seed/evd-2026-0051.enc",
                sha256_hash="b5bb9d8014a0f9b1d61e21e796d78dccdf1352f23cd32812f4850b878ae4944c",
                category="KBGO",
                description="Tangkapan layar pesan langsung dari 3 akun palsu yang menyebutkan alamat kos dan jam pulang kerja secara rinci.",
                sealed_at_utc=datetime(2026, 11, 23, 12, 18, 0, tzinfo=UTC),
            )
            session.add(senja_ev1)
            await session.flush()

        existing_senja_chr = await session.execute(
            select(ChronologyEntry).where(ChronologyEntry.user_id == senja.id)
        )
        if existing_senja_chr.first() is None:
            session.add(
                ChronologyEntry(
                    user_id=senja.id,
                    incident_date=datetime(2026, 11, 23, 11, 45, 0, tzinfo=UTC),
                    location_text="Media Sosial (Instagram DM)",
                    perpetrator_label="Akun anonim diduga mantan rekan kerja",
                    category="KBGO",
                    title="Penguntitan digital dan penyebaran informasi lokasi kos",
                    narrative="Tiga akun anonim mengirimkan foto depan gerbang kos beserta pesan ancaman jika tidak membalas telepon dalam 24 jam.",
                    linked_evidence_id=senja_ev1.id,
                )
            )

        await session.flush()

        # 7. Seed Tiket Kasus & Catatan Tindak Lanjut (CASE_WORKER & SURVIVOR)
        if lbh_apik:
            c1_res = await session.execute(
                select(CaseHandoff).where(CaseHandoff.case_code == "CASE-2026-0411")
            )
            if c1_res.scalar_one_or_none() is None:
                c1 = CaseHandoff(
                    case_code="CASE-2026-0411",
                    survivor_user_id=melati.id,
                    partner_org_id=lbh_apik.id,
                    status="COUNSELING",
                    shared_evidence_ids=[
                        melati_ev_by_code["EVD-2026-0041"].id,
                        melati_ev_by_code["EVD-2026-0042"].id,
                        melati_ev_by_code["EVD-2026-0043"].id,
                    ],
                    include_chronology=True,
                    survivor_note="Saya membutuhkan pendampingan hukum dan arahan untuk langkah perlindungan diri tanpa diketahui pihak kantor.",
                    created_at=datetime(2026, 11, 24, 8, 0, 0, tzinfo=UTC),
                    updated_at=datetime(2026, 11, 24, 10, 30, 0, tzinfo=UTC),
                )
                session.add(c1)
                await session.flush()
                session.add_all(
                    [
                        FollowupNote(
                            handoff_id=c1.id,
                            sender_role="CASE_WORKER",
                            sender_label="Advokat Rina Kartika — LBH APIK",
                            message="Halo melati-aman, berkas bukti EVD-2026-0041 hingga 0043 serta kronologi sudah kami terima dalam kondisi utuh. Apakah Anda bersedia menjadwalkan sesi konsultasi daring 30 menit besok pukul 14.00 WIB?",
                            created_at=datetime(2026, 11, 24, 9, 15, 0, tzinfo=UTC),
                        ),
                        FollowupNote(
                            handoff_id=c1.id,
                            sender_role="SURVIVOR",
                            sender_label="melati-aman",
                            message="Bersedia Bu, besok pukul 14.00 WIB saya sedang berada di tempat yang aman. Mohon diarahkan juga apakah catatan klinik sudah cukup untuk langkah awal.",
                            created_at=datetime(2026, 11, 24, 9, 48, 0, tzinfo=UTC),
                        ),
                        FollowupNote(
                            handoff_id=c1.id,
                            sender_role="CASE_WORKER",
                            sender_label="Advokat Rina Kartika — LBH APIK",
                            message="Baik, jadwal konsultasi kami kunci untuk besok 14.00 WIB. Catatan klinik sangat membantu sebagai bukti pendukung awal, dan besok kami bantu siapkan surat pengantar resmi apabila Anda memutuskan melapor.",
                            created_at=datetime(2026, 11, 24, 10, 30, 0, tzinfo=UTC),
                        ),
                    ]
                )

            c2_res = await session.execute(
                select(CaseHandoff).where(CaseHandoff.case_code == "CASE-2026-0422")
            )
            if c2_res.scalar_one_or_none() is None:
                c2 = CaseHandoff(
                    case_code="CASE-2026-0422",
                    survivor_user_id=senja.id,
                    partner_org_id=lbh_apik.id,
                    status="IN_REVIEW",
                    shared_evidence_ids=[senja_ev1.id],
                    include_chronology=True,
                    survivor_note="Mohon bantuan arahan hukum terkait penguntitan daring dan ancaman penyebaran alamat tempat tinggal saya.",
                    created_at=datetime(2026, 11, 23, 13, 10, 0, tzinfo=UTC),
                    updated_at=datetime(2026, 11, 23, 15, 5, 0, tzinfo=UTC),
                )
                session.add(c2)
                await session.flush()
                session.add(
                    FollowupNote(
                        handoff_id=c2.id,
                        sender_role="CASE_WORKER",
                        sender_label="Advokat Rina Kartika — LBH APIK",
                        message="Terima kasih sudah menghubungi LBH APIK. Tim kami sedang meninjau tangkapan layar penguntitan Anda dan segera mengirimkan panduan pengamanan awal.",
                        created_at=datetime(2026, 11, 23, 15, 5, 0, tzinfo=UTC),
                    )
                )

        if safenet:
            c3_res = await session.execute(
                select(CaseHandoff).where(CaseHandoff.case_code == "CASE-2026-0418")
            )
            if c3_res.scalar_one_or_none() is None:
                c3 = CaseHandoff(
                    case_code="CASE-2026-0418",
                    survivor_user_id=melati.id,
                    partner_org_id=safenet.id,
                    status="IN_REVIEW",
                    shared_evidence_ids=[melati_ev_by_code["EVD-2026-0041"].id],
                    include_chronology=True,
                    survivor_note="Mohon pendampingan keamanan digital untuk mencegah penyebaran foto pribadi melalui WhatsApp dan media sosial.",
                    created_at=datetime(2026, 11, 24, 8, 40, 0, tzinfo=UTC),
                    updated_at=datetime(2026, 11, 24, 11, 10, 0, tzinfo=UTC),
                )
                session.add(c3)
                await session.flush()
                session.add(
                    FollowupNote(
                        handoff_id=c3.id,
                        sender_role="CASE_WORKER",
                        sender_label="Dimas Pratama — SAFEnet",
                        message="Laporan ancaman KBGO Anda sudah masuk antrean prioritas kami. Pastikan autentikasi dua langkah pada seluruh akun media sosial sudah aktif sementara kami menyiapkan jalur pelaporan platform.",
                        created_at=datetime(2026, 11, 24, 11, 10, 0, tzinfo=UTC),
                    )
                )

        if uptd_ppa:
            c4_res = await session.execute(
                select(CaseHandoff).where(CaseHandoff.case_code == "CASE-2026-0398")
            )
            if c4_res.scalar_one_or_none() is None:
                c4 = CaseHandoff(
                    case_code="CASE-2026-0398",
                    survivor_user_id=senja.id,
                    partner_org_id=uptd_ppa.id,
                    status="LEGAL_ACTION",
                    shared_evidence_ids=[senja_ev1.id],
                    include_chronology=True,
                    survivor_note="Membutuhkan pendampingan psikologis dan rujukan rumah aman sementara.",
                    created_at=datetime(2026, 11, 19, 10, 0, 0, tzinfo=UTC),
                    updated_at=datetime(2026, 11, 22, 16, 20, 0, tzinfo=UTC),
                )
                session.add(c4)
                await session.flush()
                session.add(
                    FollowupNote(
                        handoff_id=c4.id,
                        sender_role="CASE_WORKER",
                        sender_label="Siti Rahmawati — UPTD PPA Jateng",
                        message="Pendampingan psikologis sesi pertama selesai dilaksanakan. Berkas rujukan pendampingan hukum lanjutan sudah disiapkan sesuai persetujuan Anda.",
                        created_at=datetime(2026, 11, 22, 16, 20, 0, tzinfo=UTC),
                    )
                )

        await session.commit()


async def initialize_database() -> None:
    """Membuat tabel ORM dan menjalankan seed data awal secara idempoten."""
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    if get_settings().seed_demo_data:
        await _seed_initial_data()


@asynccontextmanager
async def lifespan(_app: FastAPI) -> AsyncGenerator[None, None]:
    runtime_settings = get_settings()
    runtime_settings.validate_runtime_security()
    _ = runtime_settings.storage_path
    if not runtime_settings.skip_startup_init:
        await initialize_database()
    yield


settings = get_settings()

app = FastAPI(
    title=settings.app_name,
    version="2.0.0",
    description="Zero-Trace Encrypted Evidence Vault & Consent-Based Legal Support Router API (SEVENT X)",
    lifespan=lifespan,
    docs_url="/docs" if settings.enable_docs else None,
    redoc_url="/redoc" if settings.enable_docs else None,
    openapi_url="/openapi.json" if settings.enable_docs else None,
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


class SecurityHeadersMiddleware:
    """Pure ASGI middleware to attach zero-trace security headers without BaseHTTPMiddleware overhead."""

    def __init__(self, app: ASGIApp) -> None:
        self.app = app

    async def __call__(self, scope: Scope, receive: Receive, send: Send) -> None:
        if scope["type"] != "http":
            await self.app(scope, receive, send)
            return

        async def send_with_headers(message: Message) -> None:
            if message["type"] == "http.response.start":
                headers = list(message.get("headers", []))
                existing = {k.lower() for k, _ in headers}
                defaults = [
                    (b"x-content-type-options", b"nosniff"),
                    (b"x-frame-options", b"DENY"),
                    (b"referrer-policy", b"no-referrer"),
                    (b"cache-control", b"no-store"),
                ]
                for key, val in defaults:
                    if key not in existing:
                        headers.append((key, val))
                message["headers"] = headers
            await send(message)

        await self.app(scope, receive, send_with_headers)


app.add_middleware(SecurityHeadersMiddleware)


app.include_router(api_router, prefix="/api/v1")


@app.get("/health", tags=["Health"])
async def health_check() -> JSONResponse:
    try:
        async with AsyncSessionLocal() as session:
            await session.execute(text("SELECT 1"))
    except Exception:
        return JSONResponse(
            status_code=503,
            content={
                "status": "degraded",
                "service": "silentra-api",
                "database": "unreachable",
            },
        )
    return JSONResponse(
        status_code=200,
        content={
            "status": "ok",
            "service": "silentra-api",
            "env": settings.app_env,
            "database": "ok",
        },
    )
