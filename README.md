# SILENTRA — Brankas Bukti Digital Terenkripsi & Rujukan Pendampingan Aman

**SILENTRA** adalah platform web **Brankas Bukti Digital Terenkripsi (AES-256 & SHA-256)** dan **Sistem Rujukan Pendampingan Hukum Berbasis Persetujuan** untuk perlindungan penyintas Kekerasan Berbasis Gender (KBG) dan Kekerasan Berbasis Gender Online (KBGO) di Indonesia — dikembangkan untuk **SEVENT X (SDG 5: Gender Equality)** menggunakan **Next.js 15 App Router + TypeScript + Tailwind CSS v4** dan **FastAPI (Python) + SQLAlchemy Async**.

---

## Ringkasan Fitur & Pembaruan Utama

### 1. Keamanan Bukti & Integritas Forensik
- **Enkripsi AES-256 (`Fernet`):** Seluruh berkas bukti (tangkapan layar, rekaman audio, foto, PDF) dienkripsi sebelum disimpan di server sehingga tidak dapat dibaca pihak mana pun tanpa otorisasi sah.
- **Segel Keaslian SHA-256 + Stempel Waktu UTC:** Setiap berkas dihitung sidik jari kriptografinya (64 karakter hex) saat diunggah dan dapat diverifikasi ulang oleh pendamping hukum, LBH, atau penyidik di halaman publik `/verify` tanpa perlu login.
- **Pratinjau Disamarkan Otomatis (Blur 16px):** Seluruh pratinjau bukti pada sisi penyintas maupun portal pendamping selalu buram secara bawaan (*trauma-informed*) dan hanya terbuka saat tombol **Tampilkan** diklik.
- **Ekspor Berkas PDF Siap Lapor (`/vault/dossier`):** Menyusun ringkasan kronologi dan daftar sidik jari SHA-256 bukti dalam satu dokumen PDF terstruktur.

### 2. Mode Penyamaran di Root `/` (Tanpa Prefix URL) & Keluar Cepat Darurat
- **Mode Penyamaran (`SakuHarian`) di URL Utama `/`:**
  - Saat pengguna menekan **Mode Penyamaran** di beranda atau **Kunci ke Mode Penyamaran** di dalam brankas (maupun saat *auto-lock* 10 menit aktif), seluruh tampilan langsung berubah menjadi aplikasi catatan pengeluaran harian **SakuHarian** **tanpa mengubah URL ke prefix `/saku`** (tetap di `/`) dan otomatis mengganti judul tab browser menjadi `SakuHarian — Catatan Pengeluaran & Anggaran Harian`.
  - **Trigger Rahasia Buka Brankas:** Ketik `882910` (atau PIN 6 digit) di kolom pencarian pengeluaran, **atau** klik **3x** ikon dompet di footer.
  - **Trigger Rahasia Kembali ke Halaman Awal:** Klik **3x** pada logo/judul **`SakuHarian`** di pojok kiri atas header (kursor tetap normal dan tidak mencurigakan).
- **Pemisahan Jelas antara `Keluar Cepat (ESC 2X)` vs `Logout`:**
  - **`Keluar Cepat` (atau tekan `ESC` 2x cepat):** Menjaga seluruh data bukti tetap aman di brankas, sambil langsung membersihkan sesi memori, `sessionStorage`, `localStorage`, `cookie`, `Cache Storage`, dan `IndexedDB`, menimpa judul tab & histori tab aktif, lalu mengganti halaman ke `https://www.google.com` (`window.location.replace`) agar tombol **Back** browser tidak dapat kembali ke brankas.
  - **`Keluar Sesi (Logout)`:** Mengakhiri sesi dengan tenang dan kembali ke halaman awal `/` tanpa mengalihkan keluar dari situs.

### 3. Proteksi Akses & Arsitektur 4 Peran (Strict RBAC)
- Seluruh rute `/vault/*` dan `/mitra/dashboard` dilindungi penjaga autentikasi ketat — pengguna yang belum login wajib memasukkan kredensial melalui modal login seragam sebelum dapat mengakses dashboard.
- **Kendali Persetujuan Penuh (*Consent-Based Handoff*):** Penyintas memilih secara spesifik bukti mana yang dibagikan ke lembaga pendamping dan dapat **mencabut akses lembaga dalam 1 klik** (`REVOKED_BY_USER` → blokir instan `403`).

| Peran | Pintu Masuk | Hak Akses & Prinsip Keamanan |
| :--- | :--- | :--- |
| **Penyintas (`SURVIVOR`)** | `/` → Modal Akses Brankas (Alias & PIN) atau via Mode Penyamaran → `/vault` | Pemilik penuh brankas bukti AES-256, kronologi tertaut, pusat pelaporan, ruang pesan aman dengan pendamping, ekspor PDF, dan cabut akses lembaga 1 klik. |
| **Staf Lembaga Mitra (`CASE_WORKER`)** | `/` → Modal Portal Lembaga Mitra atau `/mitra/login` → `/mitra/dashboard` | Staf lembaga terverifikasi (LBH APIK, SAFEnet, UPTD PPA). Hanya melihat kasus aktif milik organisasinya dan **hanya** bukti yang diizinkan penyintas (tetap blur bawaan). |
| **Supervisor / Pengelola (`SYSTEM_ADMIN`)** | `/` → Modal Portal Lembaga Mitra (tab **Supervisor**) atau `/mitra/login` → `/mitra/dashboard` | **Zero-Knowledge Supervisor:** Secara teknis dilarang (`403`) mengakses berkas bukti maupun kronologi penyintas. Hanya mengelola verifikasi direktori lembaga, penerbitan/status kode rujukan, dan statistik agregat anonim. |
| **Pemeriksa Keaslian Publik (`PUBLIC_VERIFIER`)** | `/verify` (Publik tanpa login) | Mencocokkan file asli atau kode hash SHA-256 terhadap catatan server (**TERVERIFIKASI** vs **TIDAK COCOK**). |

---

## Kredensial Demo & Data Seed Realistis (Sinkron Backend & Frontend)

Seluruh akun dan data realistis berikut otomatis di-seed oleh backend ([`backend/app/main.py`](backend/app/main.py)) saat startup **dan** tersedia dalam mode fallback pratinjau lokal frontend ([`frontend/src/lib/mock-data.ts`](frontend/src/lib/mock-data.ts)):

### 1. Akun Penyintas (`SURVIVOR`)
- **Penyintas Utama:**
  - **Alias:** `melati-aman` | **PIN:** `882910`
  - **Data Tersedia:** 4 bukti terenkripsi (`EVD-2026-0041` s/d `0044`: tangkapan layar ancaman WA, rekaman panggilan intimidasi, catatan medis Klinik Pratama Tebet, mutasi transfer paksaan Rp 3,5 jt), 4 kronologi runtut yang tertaut ke bukti, serta 2 tiket pendampingan aktif (`CASE-2026-0411` LBH APIK & `CASE-2026-0418` SAFEnet) lengkap dengan riwayat percakapan 2 arah.
- **Penyintas Kedua:**
  - **Alias:** `senja-teduh` | **PIN:** `441820`
  - **Data Tersedia:** Bukti penguntitan daring (`EVD-2026-0051`), kronologi tertaut, dan tiket aktif ke LBH APIK (`CASE-2026-0422`) serta UPTD PPA Jawa Tengah (`CASE-2026-0398`).
- **Aktivasi Brankas Baru (Anonim):**
  - Pilih tab **Aktivasi Baru** di modal akses brankas, lalu gunakan kode rujukan: `SEVENTX2026` (atau `SAPA129`, `LBHAPIK`, `SAFENET`, `UPTDPPA`) untuk mendapatkan 1x *Recovery Key*.

### 2. Akun Staf Lembaga Mitra (`CASE_WORKER` — Login di Modal Portal Mitra atau `/mitra/login`)
- **LBH APIK Jakarta (2 kasus aktif: `CASE-2026-0411` & `CASE-2026-0422`):**
  - **Email:** `advokat@lbhapik.org` | **Kata Sandi:** `MitraAman2026!`
- **SAFEnet — Aduan KBGO (1 kasus aktif: `CASE-2026-0418`):**
  - **Email:** `pendamping@safenet.or.id` | **Kata Sandi:** `MitraAman2026!`
- **UPTD PPA Jawa Tengah (1 kasus aktif: `CASE-2026-0398`):**
  - **Email:** `konselor@uptdppa.jatengprov.go.id` | **Kata Sandi:** `MitraAman2026!`

### 3. Akun Supervisor / Pengelola (`SYSTEM_ADMIN` — Tab **Supervisor** di Modal Portal Mitra atau `/mitra/login`)
- **Email:** `admin@SILENTRA.id` | **Kata Sandi:** `AdminAman2026!`
- **Data Tersedia:** Statistik agregat layanan, 5 kode rujukan aktif dengan jumlah penggunaan, serta 6 lembaga mitra (5 terverifikasi + **Yayasan Pulih Jakarta** berstatus *Menunggu Verifikasi*).

### 4. Pemeriksa Keaslian Publik (`/verify`)
- Tempel salah satu hash SHA-256 bukti `EVD-2026-0041` s/d `0044` (misal: `9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08`) atau unggah file untuk melihat hasil verifikasi **TERVERIFIKASI**.

---

## Arsitektur & Struktur Proyek

```text
SILENTRA/
├── backend/                          # FastAPI + SQLAlchemy Async + AES-256/SHA-256 + ReportLab PDF
│   ├── app/
│   │   ├── main.py                   # Entry point FastAPI + auto-seed seluruh peran & data realistis
│   │   ├── core/                     # Config, database, JWT/hashing, rate limit
│   │   ├── models/vault.py           # Model ORM (VaultUser, Evidence, Chronology, CaseHandoff, dll.)
│   │   ├── services/                 # Enkripsi AES-256, storage terenkripsi, generator PDF legal
│   │   └── api/v1/endpoints/         # auth, evidence, chronology, dossier, handoff, mitra, admin, verify, support
│   └── tests/                        # Unit & integration tests (crypto & zero-knowledge RBAC)
└── frontend/                         # Next.js 15 App Router + TypeScript + Tailwind CSS v4
    └── src/
        ├── app/
        │   ├── page.tsx              # Beranda editorial SILENTRA + Mode Penyamaran root `/`
        │   ├── vault/                # Brankas Penyintas (terproteksi auth guard ketat)
        │   ├── mitra/                # Login & Dashboard Pendamping Mitra + Supervisor
        │   ├── verify/               # Verifikator Publik SHA-256
        │   └── saku/                 # Alias langsung Mode Penyamaran SakuHarian
        ├── components/
        │   ├── editorial/            # TravellingSealArtifact, SpreadWordmark, CryptographicDemoPanel, Wave & Ilustrasi
        │   ├── stealth/              # SakuHarianView, SecretUnlockModal, MitraLoginModal, QuickExitListener
        │   ├── vault/                # EvidenceCard, EvidenceDropzone, HashBadge, QuickExitButton, TimelineItem
        │   └── ui/                   # Button, Badge, Modal, SurfaceGrain
        └── hooks/                    # useVaultAuth, useVaultData, useStealthMode, useQuickExit, useAutoLock
```

---

## Menjalankan Secara Lokal

### 1. Database (SQLite Default atau MySQL Laragon)
Secara bawaan di `backend/app/core/config.py`, backend dapat langsung berjalan menggunakan SQLite lokal (`SILENTRA_local.db`), atau diarahkan ke MySQL/PostgreSQL melalui `DATABASE_URL` di `backend/.env`:
```sql
CREATE DATABASE IF NOT EXISTS SILENTRA CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 2. Menjalankan Backend (FastAPI — Port 8011)
```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\pip.exe install -r requirements.txt
copy .env.example .env
.\.venv\Scripts\uvicorn.exe app.main:app --reload --port 8011
```
Dokumentasi OpenAPI tersedia di `http://127.0.0.1:8011/docs` dan endpoint health check di `http://127.0.0.1:8011/health`.

> Untuk deploy produksi di VPS dengan **Docker + MySQL 8.4** pada port `8011`, lihat panduan lengkap di [`backend/DEPLOY_VPS.md`](backend/DEPLOY_VPS.md).

### 3. Menjalankan Frontend (Next.js)
```powershell
cd frontend
npm install
npm run dev
```
Buka `http://localhost:3000`.
> Frontend otomatis tersambung **live** ke backend saat `uvicorn` berjalan di port `8011`, dan otomatis masuk ke mode pratinjau fallback lokal apabila backend sedang tidak aktif.

---

## Verifikasi Kualitas Kode & Keamanan

```powershell
# Backend: Lint (Ruff) + Pengujian Kriptografi & RBAC (Pytest)
cd backend
.\.venv\Scripts\ruff.exe check .
.\.venv\Scripts\pytest.exe -v

# Frontend: TypeScript Strict + ESLint + Production Build
cd frontend
npm run typecheck
npm run lint
npm run build
```
