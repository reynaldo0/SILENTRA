# ARCHITECTURE_AND_STANDARDS.md — Arsitektur Enterprise & Standar Kode
## SamarSafe (Next.js App Router + FastAPI Python)

Dokumen ini menetapkan arsitektur *full-stack*, struktur folder, kontrak API, skema database, protokol kriptografi, dan standar *clean code* agar penilaian **Fungsionalitas & Implementasi Kode (30%)** meraih nilai optimal.

---

## 1. Tech Stack Lengkap

### Frontend (`frontend/`)
- **Framework:** Next.js 15+ (App Router, React 19, TypeScript `strict: true`)
- **Styling:** Tailwind CSS v4 + CSS Custom Properties
- **Ikon:** `lucide-react` (`strokeWidth={1.75}`)
- **Animasi Terkendali:** `framer-motion`
- **Form & Validasi:** `react-hook-form` + `zod`
- **State Management:** React Context / Zustand (**in-memory only**, dilarang `persist` ke `localStorage` untuk data Vault)
- **Linting & A11y:** ESLint + Prettier + `eslint-plugin-jsx-a11y`

### Backend (`backend/`)
- **Framework:** FastAPI (Python 3.11+) + Uvicorn
- **Validasi:** Pydantic v2 + `pydantic-settings`
- **Database:** SQLAlchemy 2.0 (Async) + PostgreSQL (Supabase / Neon) atau SQLite
- **Kriptografi:** `cryptography` (Fernet / AES-256) + `hashlib` (SHA-256)
- **PDF Engine:** `reportlab` (murni Python, nol kendala dependensi OS saat *deploy*)
- **Autentikasi & Rate Limit:** `python-jose` (JWT) + `passlib[bcrypt]` + `slowapi`
- **Code Quality:** `ruff` + `pytest`

### Daftar Dependensi Python (`backend/requirements.txt`)
```txt
fastapi==0.115.6
uvicorn[standard]==0.32.1
pydantic==2.10.3
pydantic-settings==2.6.1
python-multipart==0.0.19
sqlalchemy[asyncio]==2.0.36
asyncpg==0.30.0
aiosqlite==0.20.0
cryptography==44.0.0
python-jose[cryptography]==3.3.0
passlib[bcrypt]==1.7.4
slowapi==0.1.9
reportlab==4.2.5
pytest==8.3.4
httpx==0.28.1
ruff==0.8.2
```

---

## 2. Struktur Folder Monorepo (*Enterprise Clean Architecture*)

```text
samarsafe/
├── README.md
├── docs/
│   ├── REQUIREMENT.md
│   ├── DESIGN.md
│   ├── ARCHITECTURE_AND_STANDARDS.md
│   └── SPRINT_AND_SUBMISSION_PLAN.md
│
├── frontend/                              # Next.js App Router (Phase 1 Priority)
│   ├── public/
│   │   ├── favicon.ico                    # Favicon netral DapurHarian
│   │   └── images/recipes/                # Foto resep Nusantara bebas lisensi
│   ├── src/
│   │   ├── app/
│   │   │   ├── layout.tsx                 # Root layout + Font + QuickExitListener
│   │   │   ├── page.tsx                   # Stealth Mode: DapurHarian
│   │   │   ├── resep/[slug]/page.tsx      # Halaman detail resep
│   │   │   ├── verify/page.tsx            # Halaman publik Verifikasi Hash SHA-256
│   │   │   └── vault/
│   │   │       ├── layout.tsx             # Vault Shell (Sidebar + Topbar + Quick Exit)
│   │   │       ├── page.tsx               # Ringkasan Brankas
│   │   │       ├── evidence/page.tsx      # Upload & Daftar Bukti Terenkripsi
│   │   │       ├── chronology/page.tsx    # Penyusun & Timeline Kronologi
│   │   │       ├── dossier/page.tsx       # Preview & Export PDF Siap Lapor
│   │   │       └── support/page.tsx       # Direktori Bantuan Hukum (LBH/UPTD PPA)
│   │   ├── components/
│   │   │   ├── ui/                        # Button, Card, Input, Badge, Modal
│   │   │   ├── stealth/                   # RecipeCard, StealthSearchBar, SecretUnlockModal
│   │   │   └── vault/                     # QuickExitButton, EvidenceDropzone, TimelineItem, HashBadge
│   │   ├── hooks/
│   │   │   ├── useQuickExit.ts            # ESC 2x + session wipe + location.replace
│   │   │   ├── useAutoLock.ts             # Idle timeout 10 menit
│   │   │   └── useVaultAuth.ts            # In-memory JWT & Vault state
│   │   ├── lib/
│   │   │   ├── api-client.ts              # Fetch wrapper dengan interceptor token in-memory
│   │   │   ├── icon-map.ts                # Registri ikon lucide-react
│   │   │   └── mock-data.ts               # Data realistis untuk Phase 1 (UI-First)
│   │   └── types/
│   │       └── vault.ts                   # Interface TypeScript strict
│   └── package.json
│
└── backend/                               # FastAPI Python (Phase 2)
    ├── app/
    │   ├── main.py                        # Entry point, CORS, Middleware, Router mount
    │   ├── core/
    │   │   ├── config.py                  # Pydantic Settings (.env loader)
    │   │   ├── security.py                # JWT, Bcrypt PIN, AES-256, SHA-256
    │   │   └── database.py                # Async SQLAlchemy engine & session
    │   ├── models/                        # SQLAlchemy ORM models
    │   ├── schemas/                       # Pydantic v2 Request/Response DTOs
    │   ├── services/                      # crypto_service.py, storage_service.py, pdf_service.py
    │   └── api/v1/endpoints/              # auth.py, evidence.py, chronology.py, dossier.py, verify.py, support.py
    ├── tests/test_crypto.py               # Pytest unit tests
    ├── requirements.txt
    └── .env.example
```

---

## 3. Protokol Keamanan & Kriptografi

### Alur Pengamanan File (`POST /api/v1/evidence/upload`)
1. Client mengirim file via `multipart/form-data` + header `Authorization: Bearer <JWT>`.
2. FastAPI membaca *raw bytes* file di memori dan memvalidasi ukuran (`<= 10MB`) serta tipe MIME.
3. **Integrity Sealing:** `sha256_hash = hashlib.sha256(raw_bytes).hexdigest()` + `sealed_at = datetime.now(timezone.utc)`.
4. **Encryption at Rest:** `encrypted_bytes = fernet.encrypt(raw_bytes)` (AES-256/Fernet dengan *master key* di environment variable).
5. **Storage:** Hanya `encrypted_bytes` yang ditulis ke *storage* dengan nama file acak (`UUIDv4.enc`).
6. **Zero-Leak Response:** API mengembalikan metadata (`id`, `original_name`, `sha256_hash`, `sealed_at`, `category`) tanpa mengekspos *path* internal server.

---

## 4. Kontrak REST API Utama (OpenAPI v1)

| Method | Endpoint | Auth | Deskripsi |
| :--- | :--- | :---: | :--- |
| `POST` | `/api/v1/auth/register` | Publik | Membuat brankas baru (alias + PIN/passphrase → JWT) |
| `POST` | `/api/v1/auth/unlock` | Publik | Membuka brankas dari pemicu rahasia (PIN → JWT) |
| `POST` | `/api/v1/evidence/upload` | JWT | Unggah file, hitung SHA-256, enkripsi AES, simpan |
| `GET` | `/api/v1/evidence` | JWT | Ambil daftar metadata seluruh bukti milik pengguna |
| `GET` | `/api/v1/evidence/{id}/preview` | JWT | Dekripsi *on-the-fly* di memori & stream ke client |
| `DELETE` | `/api/v1/evidence/{id}` | JWT | Hapus permanen file terenkripsi & metadata |
| `POST` | `/api/v1/verify` | Publik | Unggah file untuk dicocokkan SHA-256 dengan catatan server |
| `GET/POST` | `/api/v1/chronology` | JWT | Ambil timeline / tambah catatan kronologi baru |
| `POST` | `/api/v1/dossier/export` | JWT | Generate & download `SamarSafe_Dossier_<date>.pdf` |
| `GET` | `/api/v1/support` | Publik | Filter direktori LBH/UPTD PPA berdasarkan provinsi & kategori |

---

## 5. Skema Database PostgreSQL / Supabase (`schema.sql`)

```sql
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE vault_users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    alias VARCHAR(64) NOT NULL UNIQUE,
    pin_hash TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE evidences (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES vault_users(id) ON DELETE CASCADE,
    evidence_code VARCHAR(32) NOT NULL UNIQUE,
    original_filename VARCHAR(255) NOT NULL,
    mime_type VARCHAR(100) NOT NULL,
    file_size_bytes BIGINT NOT NULL,
    storage_object_key VARCHAR(255) NOT NULL,
    sha256_hash CHAR(64) NOT NULL,
    category VARCHAR(50) NOT NULL,
    description TEXT,
    sealed_at_utc TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_evidences_user ON evidences(user_id);
CREATE INDEX idx_evidences_hash ON evidences(sha256_hash);

CREATE TABLE chronology_entries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES vault_users(id) ON DELETE CASCADE,
    incident_date TIMESTAMPTZ NOT NULL,
    location_text VARCHAR(255),
    category VARCHAR(50) NOT NULL,
    title VARCHAR(180) NOT NULL,
    narrative TEXT NOT NULL,
    linked_evidence_id UUID REFERENCES evidences(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE support_directories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_name VARCHAR(180) NOT NULL,
    service_type VARCHAR(60) NOT NULL,
    province VARCHAR(100) NOT NULL,
    city VARCHAR(100),
    contact_phone VARCHAR(50),
    contact_url VARCHAR(255),
    operating_hours VARCHAR(100),
    is_verified BOOLEAN NOT NULL DEFAULT TRUE
);

INSERT INTO support_directories (organization_name, service_type, province, city, contact_phone, contact_url, operating_hours)
VALUES
('SAPA 129 (KemenPPPA)', 'Darurat', 'Nasional', 'Seluruh Indonesia', '129 / 08111-129-129', 'https://kemenpppa.go.id', '24 Jam'),
('Komnas Perempuan', 'Bantuan Hukum', 'Nasional', 'Jakarta Pusat', '(021) 3903963', 'https://komnasperempuan.go.id', 'Senin-Jumat 09.00-16.00 WIB'),
('SAFEnet (Aduan KBGO)', 'KBGO', 'Nasional', 'Seluruh Indonesia', 'Formulir Daring', 'https://aduan.safenet.or.id', 'Daring 24 Jam'),
('LBH APIK Jakarta', 'Bantuan Hukum', 'DKI Jakarta', 'Jakarta Timur', '0813-8882-2669', 'https://lbhapik.org', 'Senin-Jumat 09.00-17.00 WIB'),
('UPTD PPA Jawa Tengah', 'Psikologis', 'Jawa Tengah', 'Semarang', '(024) 76632519', 'https://dp3ap2kb.jatengprov.go.id', 'Senin-Jumat 08.00-15.30 WIB');
```

---

## 6. Standar Kualitas Kode (*Clean Code Rules*)

1. **Conventional Commits:** `feat(vault): ...`, `fix(stealth): ...`, `refactor(crypto): ...`.
2. **Pemisahan Layer Backend:** Router (`endpoints/`) hanya menangani validasi HTTP & memanggil `services/`.
3. **Environment Safety:** `.env` wajib masuk `.gitignore`, sediakan `.env.example`.
4. **Unit Testing Minimal:** `backend/tests/test_crypto.py` wajib menguji roundtrip enkripsi-dekripsi, ketidakbacaan *ciphertext*, dan sensitivitas perubahan 1 *byte* pada SHA-256.
