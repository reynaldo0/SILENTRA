# SPRINT_AND_SUBMISSION_PLAN.md — Rencana Eksekusi 6 Hari (UI-First)
## Target Submit: 29 November 2026 (Keunggulan Tiebreaker Lebih Awal)

---

## Pembagian Peran Tim (3–4 Orang)
- **Lead Frontend & UI/UX (1–2 Orang):** Next.js App Router, Tailwind, sistem desain Anti-AI-Slop, *Stealth Mode*, *Quick Exit*, responsivitas & aksesibilitas.
- **Lead Backend & Security (1 Orang):** FastAPI, enkripsi AES-256, SHA-256, PostgreSQL/Supabase, PDF Dossier (`reportlab`), *deployment* API.
- **Product, QA & Documentation (1 Orang):** Data direktori LBH/UPTD PPA terverifikasi, penyusunan proposal (template panitia maks. 25 halaman), *testing* E2E, dan video demo 5 menit.

---

## Jadwal Sprint Harian

### Hari 1 (24 Nov) — Fondasi & Stealth Mode ("DapurHarian")
- [ ] Inisialisasi monorepo GitHub (publik) + Next.js App Router + Tailwind + `lucide-react`.
- [ ] Pasang token CSS dan font (`Newsreader`, `Plus Jakarta Sans`, `JetBrains Mono`).
- [ ] Bangun halaman `/` (*DapurHarian*) lengkap dengan 6–8 resep Indonesia realistis, filter kategori, dan halaman detail resep.
- [ ] Implementasikan *Secret Trigger* di kolom pencarian resep (misal ketik PIN `882910` -> masuk ke `/vault`).

### Hari 2 (25 Nov) — Vault UI, Quick Exit & Interactive Flows
- [ ] Bangun Vault Shell (`/vault/layout.tsx`) dengan tombol **Keluar Cepat (ESC 2x)** + hook `useQuickExit` (`window.location.replace`).
- [ ] Bangun UI **Brankas Bukti** (drag-and-drop upload, *default blur preview*, badge AES-256 & potongan SHA-256).
- [ ] Bangun UI **Smart Chronology Builder** (form bertahap + timeline vertikal interaktif).
- [ ] Bangun UI **Legal & Support Router** (filter provinsi + daftar LBH/UPTD PPA) & halaman publik `/verify`.
- [ ] Audit visual ketat terhadap **Manifesto Anti-AI-Slop** & aksesibilitas *keyboard*.

### Hari 3 (26 Nov) — Backend FastAPI & Cryptography Engine
- [ ] Setup FastAPI + PostgreSQL/Supabase menggunakan skema SQL.
- [ ] Implementasikan `crypto_service.py` (SHA-256 + AES-256 encrypt/decrypt) + `test_crypto.py`.
- [ ] Implementasikan endpoint `auth`, `evidence`, `chronology`, `verify`, dan `support`.

### Hari 4 (27 Nov) — PDF Dossier Engine & Integrasi Full-Stack
- [ ] Implementasikan `pdf_service.py` dengan `reportlab` untuk menghasilkan PDF Legal-Ready Dossier yang rapi.
- [ ] Ganti seluruh *mock data* di Next.js dengan panggilan asli ke FastAPI (`api-client.ts`).
- [ ] Uji alur penuh *end-to-end*: Stealth → Unlock → Upload → Cek DB terenkripsi → Tambah Kronologi → Export PDF → Verify Hash → Quick Exit.

### Hari 5 (28 Nov) — Deployment Publik & Penyusunan Proposal
- [ ] Deploy Frontend ke **Vercel** dan Backend ke **Render / Railway** (pastikan HTTPS & CORS aktif).
- [ ] Uji link publik di perangkat berbeda (laptop & HP Android/iOS).
- [ ] Finalisasi **Proposal Karya** sesuai template panitia (tanpa mengubah struktur, maks. 25 halaman) + Surat Pernyataan Orisinalitas.

### Hari 6 (29 Nov) — Video Demo 5 Menit & Early Submission
- [ ] Rekam & edit video demo maks. 5 menit dengan format judul wajib:  
  `"Nama Tim | SoftDev - SEVENT X National Competition"`
- [ ] Cek ulang seluruh komponen wajib: URL aktif, GitHub publik, Proposal, Surat Orisinalitas, Link YouTube.
- [ ] **Submit pada 29 November** (lebih awal dari tenggat 30 November untuk mengamankan *tiebreaker*).

---

## Skrip Ringkas Video Demo (Maks. 5 Menit)
1. **00:00–00:50 | Masalah & Urgensi:** Data singkat KBG/KBGO di Indonesia + 3 hambatan penyintas.
2. **00:50–01:45 | Stealth Mode & Quick Exit:** Buka *DapurHarian*, cari resep biasa, lalu masukkan PIN rahasia → masuk brankas → tekan `ESC` 2x → lompat ke Google dan tombol *Back* tidak kembali.
3. **01:45–03:10 | Bukti Teknis (AES-256 & SHA-256):** Unggah tangkapan layar ancaman → tunjukkan pratinjau buram otomatis, kode SHA-256 + UTC Timestamp, dan bukti bahwa file tersimpan terenkripsi.
4. **03:10–04:20 | Kronologi, PDF Dossier & Legal Router:** Tambah 1 kejadian di *timeline* → klik *Export PDF* dan buka dokumen PDF hasil *generate* → tunjukkan filter layanan LBH/UPTD PPA terdekat.
5. **04:20–05:00 | Verifikasi Integritas & Penutup:** Uji halaman `/verify` (unggah file asli → **TERVERIFIKASI**), lalu tutup dengan dampak berkelanjutan bagi SDG 5.
