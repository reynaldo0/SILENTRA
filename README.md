# SamarSafe — Master Documentation Blueprint (SEVENT X)

**SamarSafe** adalah brankas bukti digital terenkripsi (*Zero-Trace Encrypted Evidence Vault*) dan navigator bantuan hukum berbasis web untuk penyintas Kekerasan Berbasis Gender (KBG) dan Kekerasan Berbasis Gender Online (KBGO) di Indonesia.

Proyek ini dirancang khusus untuk cabang **Software Development (Kategori Website)** pada kompetisi **SEVENT X — Telkom University Purwokerto**, menyelaraskan **SDG 5: Gender Equality** dengan standar rekayasa perangkat lunak modern (Next.js App Router + FastAPI Python).

---

## Strategi Pengembangan (UI-First, Enterprise-Clean)

1. **Fase 1 (Prioritas Utama): Modern UI/UX & Interactive Frontend (Next.js)**
   - Membangun antarmuka *Stealth Mode* ("DapurHarian") dan *Vault Mode* ("SamarSafe") dengan standar **Anti-AI-Slop**.
   - Memastikan seluruh *user flow* (pemicu rahasia, *Quick Exit*, *upload* bukti, *timeline* kronologi, direktori bantuan, verifikasi hash) berjalan mulus secara interaktif terlebih dahulu.
2. **Fase 2: FastAPI Backend & Cryptography Engine (Python)**
   - Menghubungkan *frontend* ke REST API FastAPI untuk enkripsi file **AES-256**, sidik jari integritas **SHA-256 + UTC Timestamp**, verifikasi publik, dan generasi **PDF Legal-Ready Dossier**.
3. **Fase 3: Hardening, Deployment & Early Submission**
   - *End-to-end testing*, *deployment* publik (Vercel + Render/Railway), audit repositori GitHub publik, penyusunan proposal, dan perekaman video demo 5 menit.

---

## Daftar Dokumen dalam Paket Ini

| File | Isi Utama |
| :--- | :--- |
| `README.md` | Ringkasan proyek, strategi *UI-First*, dan indeks seluruh dokumentasi. |
| `REQUIREMENT.md` | Spesifikasi kebutuhan fungsional (FR-01 s.d. FR-08), non-fungsional, persona, dan pemetaan rubrik penilaian SEVENT X. |
| `DESIGN.md` | Manifesto **Anti-AI-Slop**, dual-tema (*DapurHarian* vs *SamarSafe*), token CSS siap pakai, tipografi editorial, registri ikon (`lucide-react`), *wireframe*, dan WCAG 2.1 AA. |
| `ARCHITECTURE_AND_STANDARDS.md` | *Tech stack* Next.js + FastAPI, struktur folder *enterprise*, protokol AES-256 & SHA-256, kontrak OpenAPI v1, skema PostgreSQL/Supabase, `requirements.txt`, dan aturan *clean code*. |
| `SPRINT_AND_SUBMISSION_PLAN.md` | Jadwal eksekusi 6 hari (target *submit* lebih awal untuk *tiebreaker*), pembagian peran tim, dan skrip video demo 5 menit. |
