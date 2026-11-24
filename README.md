# SamarSafe — Zero-Trace Encrypted Evidence Vault & Legal Support Router

**SamarSafe** adalah brankas bukti digital terenkripsi (*Zero-Trace Encrypted Evidence Vault*) dan navigator bantuan hukum berbasis web untuk penyintas Kekerasan Berbasis Gender (KBG) dan Kekerasan Berbasis Gender Online (KBGO) di Indonesia — dibangun untuk **SEVENT X (SDG 5: Gender Equality)** dengan arsitektur **Next.js App Router + FastAPI Python**.

---

## Fitur Utama

1. **Stealth Mode ("DapurHarian" — `/` & `/resep/[slug]`)**
   - Portal resep masakan rumahan Nusantara fungsional lengkap dengan pencarian, filter kategori, detail resep, serta metadata HTML dan favicon netral.
   - **Secret Trigger:** Ketik PIN 6 digit demo (`882910`) atau `samarsafe` pada kolom pencarian resep, atau klik 3x ikon DapurHarian di footer untuk membuka modal autentikasi tersembunyi.
2. **Quick Exit & Zero-Trace Security**
   - Tombol melayang **Keluar Cepat** di topbar Vault dan pintasan keyboard global `ESC` **2x dalam 600ms**.
   - Menghapus seluruh sesi/token in-memory + `sessionStorage.clear()` lalu menjalankan `window.location.replace("https://www.google.com")` agar tombol *Back* tidak kembali ke brankas.
   - Nol `localStorage` dan nol *persistent cookie* untuk data Vault, dilengkapi **Auto-Lock 10 menit**.
3. **Encrypted Evidence Vault (`/vault/evidence`)**
   - Enkripsi *at-rest* **AES-256 (Fernet)** dengan nama objek acak `UUIDv4.enc` (zero plaintext on disk).
   - Sidik jari integritas **SHA-256** + **UTC Timestamp** otomatis.
   - **Trauma-Informed UX:** Pratinjau gambar buram default (`blur(16px)`) dengan tombol *"Tampilkan"* / *"Sembunyikan"*.
4. **Smart Chronology Builder (`/vault/chronology`)**
   - Formulir pencatatan kejadian 3 tahap dengan bahasa non-menghakimi dan lini masa kronologis interaktif.
5. **Legal-Ready PDF Dossier (`/vault/dossier`)**
   - Ekspor berkas siap lapor (**ReportLab PDF** di backend FastAPI + fallback print-ready) berisi ringkasan kasus (mendukung Mode Anonim), tabel kronologi, inventaris SHA-256, dan *disclaimer* hukum.
6. **Legal & Support Router (`/vault/support`) & Public Integrity Verifier (`/verify`)**
   - Direktori lembaga bantuan hukum & psikologis terverifikasi (SAPA 129, Komnas Perempuan, SAFEnet, LBH APIK, UPTD PPA) dengan filter provinsi & jenis layanan + checklist persiapan melapor.
   - Halaman publik `/verify` tanpa login bagi pendamping/LBH untuk mencocokkan sidik jari SHA-256 file asli (**TERVERIFIKASI** vs **TIDAK COCOK**).

---

## Struktur Monorepo

```text
samarsafe/
├── frontend/          # Next.js 15 App Router, React 19, TypeScript strict, Tailwind CSS v4
└── backend/           # FastAPI Python, SQLAlchemy 2.0 Async, AES-256 Fernet, SHA-256, ReportLab PDF
```

---

## Menjalankan Secara Lokal

### 1. Frontend (Next.js)
```bash
cd frontend
npm install
npm run dev
```
Buka `http://localhost:3000`. Untuk masuk ke Vault demo, ketik `882910` pada kolom pencarian resep.

### 2. Backend (FastAPI)
```bash
cd backend
python -m venv .venv
# Windows PowerShell:
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
copy .env.example .env
uvicorn app.main:app --reload --port 8000
```
Dokumentasi OpenAPI interaktif tersedia di `http://localhost:8000/docs`.

### 3. Pengujian & Verifikasi Kualitas Kode
```bash
# Frontend
cd frontend && npx tsc --noEmit && npm run lint

# Backend
cd backend && ruff check . && pytest
```
