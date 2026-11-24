# SamarSafe — Zero-Trace Encrypted Evidence Vault & Legal Support Router

**SamarSafe** adalah brankas bukti digital terenkripsi (*Zero-Trace Encrypted Evidence Vault*) dan sistem rujukan pendampingan hukum berbasis persetujuan (*Consent-Based Case Handoff*) untuk penyintas Kekerasan Berbasis Gender (KBG) dan Kekerasan Berbasis Gender Online (KBGO) di Indonesia — dibangun untuk **SEVENT X (SDG 5: Gender Equality)** dengan arsitektur **Next.js App Router + FastAPI Python + MySQL/SQLAlchemy**.

---

## Arsitektur 4 Role & Keamanan Berlapis

| Role | Pintu Masuk | Hak Akses & Prinsip Keamanan |
| :--- | :--- | :--- |
| **`SURVIVOR`** | `/` (DapurHarian) → Secret Trigger → `/vault` | Pemilik penuh brankas bukti AES-256, kronologi, ekspor PDF, dan kontrol *Consent-Based Handoff* (pilih bukti spesifik & cabut akses lembaga kapan saja). |
| **`CASE_WORKER`** | `/mitra/login` → `/mitra/dashboard` | Staf lembaga terverifikasi (LBH/UPTD PPA/SAFEnet). Hanya dapat melihat kasus milik organisasinya yang berstatus aktif (bukan `REVOKED_BY_USER`) dan **hanya** bukti pada `shared_evidence_ids`. |
| **`SYSTEM_ADMIN`** | `/mitra/login` → `/mitra/dashboard` | **Zero-Knowledge Admin:** Dilarang secara teknis (RBAC `403`) mengakses tabel `evidences` maupun `chronology_entries`. Hanya mengelola verifikasi mitra, penerbitan `access_codes`, dan statistik agregat anonim. |
| **`PUBLIC_VERIFIER`** | `/verify` (Publik tanpa login) | Pendamping/LBH/penyidik mencocokkan sidik jari **SHA-256** file asli terhadap catatan server (**TERVERIFIKASI** vs **TIDAK COCOK**). |

---

## Kredensial Demo Evaluasi (Auto-Seed di Database)

> **Catatan Kamuflase:** Seluruh kredensial demo di bawah ini hanya didokumentasikan di `README.md` dan **tidak** ditampilkan di halaman publik *DapurHarian* agar kamuflase penyintas tetap 100% utuh.

1. **Penyintas (`SURVIVOR`):**
   - Buka `/` (*DapurHarian*) → ketik `882910` di kolom pencarian resep (atau klik **3x** ikon sendok-garpu di footer) untuk membuka Gerbang SamarSafe.
   - **Masuk Brankas Demo:** Alias `melati-aman` | PIN `882910`
   - **Aktivasi Brankas Baru (Anonim):** Gunakan Kode Rujukan Mitra `SEVENTX2026` (atau `SAPA129`, `LBHAPIK`, `SAFENET`, `UPTDPPA`) → menerima 1x *Recovery Key*.
2. **Staf Lembaga Mitra (`CASE_WORKER` — LBH APIK Jakarta):**
   - Buka `/mitra/login` → Email `advokat@lbhapik.org` | Password `MitraAman2026!`
3. **Administrator Zero-Knowledge (`SYSTEM_ADMIN`):**
   - Buka `/mitra/login` → Email `admin@samarsafe.id` | Password `AdminAman2026!`

---

## Menjalankan Secara Lokal

### 1. Database MySQL (Laragon) / Portable `DATABASE_URL`
Konfigurasi database sepenuhnya dibaca dari `DATABASE_URL` di `backend/.env` (mendukung MySQL Laragon lokal maupun PostgreSQL/MySQL cloud saat deployment tanpa mengubah kode).
```sql
CREATE DATABASE IF NOT EXISTS samarsafe CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 2. Backend (FastAPI)
```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\pip.exe install -r requirements.txt
copy .env.example .env
.\.venv\Scripts\uvicorn.exe app.main:app --reload --port 8000
```
Dokumentasi OpenAPI tersedia di `http://127.0.0.1:8000/docs`.

### 3. Frontend (Next.js)
```powershell
cd frontend
npm install
npm run dev
```
Buka `http://localhost:3000`.

### 4. Verifikasi Kualitas Kode & Keamanan
```powershell
# Backend (Ruff + Pytest Crypto & RBAC Zero-Knowledge)
cd backend && .\.venv\Scripts\ruff.exe check . && .\.venv\Scripts\pytest.exe -v

# Frontend (TypeScript strict + ESLint + jsx-a11y)
cd frontend && npx tsc --noEmit && npm run lint
```
