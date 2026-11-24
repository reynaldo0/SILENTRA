# REQUIREMENT.md — Software Requirements Specification (SRS)
## SamarSafe: Zero-Trace Encrypted Evidence Vault & Legal Support Router

**Versi:** 1.1.0  
**Target Kompetisi:** SEVENT X — Software Development (Kategori Website)  
**Subtema SDGs:** SDG 5 — Gender Equality  
**Pendekatan:** Frontend-First (Next.js) diikuti Integrasi Backend (FastAPI)

---

## 1. Ringkasan Eksekutif & Latar Belakang Masalah

Penyintas Kekerasan Berbasis Gender (KBG) dan Kekerasan Berbasis Gender Online (KBGO) di Indonesia menghadapi tiga hambatan krusial saat berupaya mencari keadilan:
1. **Risiko Keamanan Fisik & Privasi:** Menginstal aplikasi pelapor kekerasan di ponsel sangat berisiko apabila pelaku sering memeriksa perangkat korban.
2. **Kerapuhan Bukti Digital:** Bukti berupa tangkapan layar percakapan, foto, atau rekaman suara sering terhapus paksa oleh pelaku, hilang saat ganti perangkat, atau diragukan keasliannya karena tidak memiliki pencatatan waktu dan integritas yang rapi.
3. **Disorientasi Prosedur Hukum:** Penyintas dalam kondisi trauma kerap kesulitan menyusun kronologi kejadian secara runtut serta bingung menentukan lembaga bantuan hukum/psikologis yang tepat dan terverifikasi.

**SamarSafe** hadir sebagai *web-based first-response tool* tanpa instalasi yang menyamarkan diri sebagai situs resep masakan harian (*Stealth Mode*), menyediakan brankas bukti terenkripsi **AES-256** dengan sidik jari **SHA-256**, penyusun kronologi otomatis, ekspor **PDF Legal-Ready Dossier**, dan direktori rujukan layanan terverifikasi.

---

## 2. Target Pengguna (*User Personas*)

| Persona | Kebutuhan Utama | Kondisi Penggunaan |
| :--- | :--- | :--- |
| **Penyintas KBG/KBGO (Pengguna Utama)** | Menyimpan bukti secara rahasia, keluar instan saat darurat, menyusun kronologi tanpa stres, menemukan kontak LBH/UPTD PPA. | Mengakses via browser ponsel/laptop di situasi rentan; membutuhkan antarmuka tenang, cepat, dan tidak mencurigakan. |
| **Pendamping / LBH / Penyidik (Pengguna Sekunder)** | Menerima berkas kronologi terstruktur (PDF) dan memverifikasi bahwa file bukti belum dimanipulasi sejak tanggal pengamanan. | Mengakses halaman verifikasi hash (`/verify`) secara publik tanpa perlu login ke brankas korban. |

---

## 3. Kebutuhan Fungsional (*Functional Requirements*)

### FR-01: Antarmuka Kamuflase (*Stealth Mode — "DapurHarian"*)
- **FR-01.1:** URL utama (`/`) wajib menampilkan situs publik yang sepenuhnya fungsional sebagai portal resep masakan rumahan ("DapurHarian") lengkap dengan pencarian resep, filter kategori, dan halaman detail resep sungguhan.
- **FR-01.2:** Metadata HTML (`<title>`, `<meta description>`, dan `favicon.ico`) wajib menggunakan identitas "DapurHarian" agar riwayat browser (*history*) dan *tab* tetap netral.
- **FR-01.3:** Pemicu rahasia (*Secret Trigger*): mengetikkan PIN 6 digit atau kata sandi khusus pada kolom pencarian resep (atau klik 3x pada ikon khusus di *footer*) akan membuka modal autentikasi tersembunyi atau langsung masuk ke *Vault Mode*.
- **FR-01.4:** Jika pengguna mengetik kata pencarian biasa (misal: "Soto Ayam"), sistem harus tetap berfungsi normal sebagai pencarian resep.

### FR-02: Tombol Kabur Instan (*Quick Exit & Session Wipe*)
- **FR-02.1:** Tombol melayang (*floating button*) **"Keluar Cepat"** selalu terlihat di pojok kanan atas selama berada di dalam *Vault Mode*.
- **FR-02.2:** Pintasan *keyboard* global: menekan tombol `ESC` sebanyak **2 kali dalam 600ms** langsung memicu *Quick Exit*.
- **FR-02.3:** Mekanisme pembersihan saat *Quick Exit* dipicu:
  1. Menghapus seluruh *token* autentikasi dari memori React/state.
  2. Menjalankan `sessionStorage.clear()` dan membersihkan *state* sensitif.
  3. Menjalankan `window.location.replace("https://www.google.com")` agar tombol *Back* pada browser tidak dapat kembali ke halaman brankas.

### FR-03: Autentikasi Anonim & Berbasis PIN/Passphrase
- **FR-03.1:** Pengguna dapat membuat brankas baru menggunakan *alias* (tanpa kewajiban nama asli/email pribadi) dan *PIN/Passphrase* kuat.
- **FR-03.2:** *Access Token* (JWT) hanya disimpan di **in-memory state** (tidak disimpan di `localStorage` atau *persistent cookie*) agar tidak meninggalkan jejak jika browser ditutup paksa.
- **FR-03.3:** Otomatis mengunci (*auto-lock*) dan kembali ke tampilan kamuflase apabila tidak ada aktivitas selama 10 menit.

### FR-04: Brankas Bukti Terenkripsi (*Encrypted Evidence Vault*)
- **FR-04.1:** Mendukung unggah bukti berformat `JPG`, `PNG`, `WEBP`, `PDF`, `MP3/WAV`, dan catatan teks (`TXT`) dengan batas ukuran wajar (maks. 10 MB per file untuk MVP).
- **FR-04.2:** Setiap file yang diunggah diproses di *backend* FastAPI untuk:
  - Menghitung *hash* **SHA-256** dari *bytes* asli sebelum enkripsi.
  - Mencatat **UTC Timestamp** sisi server (*immutable*).
  - Mengenkripsi *payload* file menggunakan **AES-256 (Fernet / AES-256-GCM)** sebelum disimpan ke penyimpanan objek/disk.
- **FR-04.3:** Pengguna dapat melihat daftar bukti, menambahkan label kategori (*Ancaman*, *KBGO*, *Fisik*, *Verbal*, *Finansial*), melihat pratinjau terdekripsi secara aman di memori (dengan *default blur*), serta menghapus bukti secara permanen (*hard delete*).

### FR-05: Verifikasi Integritas Bukti (*Cryptographic Chain-of-Custody*)
- **FR-05.1:** Setiap bukti memiliki ID unik (`EVD-YYYY-XXXX`), kode *hash* SHA-256, dan *timestamp* pengamanan.
- **FR-05.2:** Tersedia halaman publik **Verifikasi Integritas (`/verify`)** di mana pendamping/LBH dapat mengunggah ulang salinan file asli; sistem menghitung ulang SHA-256 dan mencocokkannya dengan catatan server untuk mengembalikan status **TERVERIFIKASI (Identik)** atau **TIDAK COCOK (Telah Diubah)**.

### FR-06: Penyusun Kronologi Cerdas (*Smart Chronology Builder*)
- **FR-06.1:** Formulir pencatatan kejadian dirancang bertahap (*step-by-step*) dengan bahasa non-menghakimi: *Kapan terjadi? Di mana? Siapa pelaku (opsional/inisial)? Apa yang terjadi? Lampirkan bukti terkait.*
- **FR-06.2:** Menampilkan seluruh catatan dalam bentuk **Timeline Kronologis Interaktif** yang dapat difilter berdasarkan kategori kekerasan dan rentang tanggal.

### FR-07: Generator Berkas Siap Lapor (*Legal-Ready PDF Dossier*)
- **FR-07.1:** Pengguna dapat memilih seluruh atau sebagian entri kronologi beserta lampiran buktinya untuk diekspor menjadi satu dokumen **PDF profesional**.
- **FR-07.2:** Isi dokumen PDF mencakup:
  - Sampul & ringkasan kasus (mendukung mode anonim).
  - Tabel kronologi terurut secara tanggal dan waktu.
  - Daftar inventaris bukti lengkap dengan kode **SHA-256** dan **UTC Timestamp**.
  - *Disclaimer* hukum bahwa dokumen ini merupakan arsip pendamping awal (*preliminary evidence log*), bukan pengganti forensik digital resmi kepolisian.

### FR-08: Navigator Layanan Bantuan (*Legal & Support Router*)
- **FR-08.1:** Direktori lembaga terverifikasi di Indonesia (UPTD PPA, LBH APIK, Komnas Perempuan, SAPA 129, SAFEnet untuk KBGO, layanan konseling).
- **FR-08.2:** Filter berdasarkan **Provinsi/Kota** dan **Jenis Layanan** (*Bantuan Hukum*, *Psikologis*, *Rumah Aman*, *Darurat KBGO*).
- **FR-08.3:** Dilengkapi *checklist* interaktif persiapan sebelum melapor serta tautan kontak langsung yang aman.

---

## 4. Kebutuhan Non-Fungsional (*Non-Functional Requirements*)

1. **Kualitas Visual (Anti-AI-Slop):** Tampilan mengikuti standar editorial modern, bersih, memiliki hirarki tipografi tegas, kontras tinggi, dan **bebas** dari estetika klise hasil generator AI.
2. **Aksesibilitas (WCAG 2.1 AA):**
   - Rasio kontras teks minimal `4.5:1` (teks normal) dan `3:1` (teks besar/ikon).
   - 100% dapat dinavigasi via *keyboard* (`Tab`, `Enter`, `Esc`) dengan indikator `focus-visible` yang jelas.
   - Mendukung atribut ARIA lengkap (`aria-label`, `role`, `aria-live`) dan kontrol ukuran teks (Normal / Besar).
3. **Performa & Responsivitas:**
   - *Mobile-first responsive design* (`360px` hingga `1440px+`).
   - *Quick Exit* tereksekusi dalam `< 100ms`.
   - Waktu muat halaman utama (*First Contentful Paint*) `< 1.5s`.
4. **Keamanan & Privasi (*Security by Design*):**
   - Tidak ada log isi catatan korban atau *plaintext* bukti di *console* maupun *server logs*.
   - Seluruh komunikasi wajib via HTTPS saat *deployment*.
   - Validasi tipe file ketat (MIME type + ekstensi) dan sanitasi input.
5. **Kualitas Kode (*Enterprise Clean Code*):**
   - TypeScript `strict: true` tanpa `any` sembarangan.
   - Pemisahan tegas antara *UI components*, *business hooks*, *API clients*, dan *backend services*.
   - Dokumentasi OpenAPI (`/docs`) otomatis dan rapi pada FastAPI.

---

## 5. Pemetaan terhadap Kriteria Penilaian SEVENT X

| Kriteria Penyisihan | Bobot | Strategi Maksimasi Skor SamarSafe |
| :--- | :---: | :--- |
| **Fungsionalitas & Implementasi Kode** | **30%** | Arsitektur Next.js + FastAPI terpisah rapi, enkripsi AES-256 & SHA-256 bekerja nyata *end-to-end*, ekspor PDF jalan langsung, *deployment* aktif 24/7, GitHub publik bersih. |
| **Kesesuaian Tema (SDG 5)** | **25%** | Menjawab langsung target SDG 5.2 (penghapusan segala bentuk kekerasan terhadap perempuan dan anak perempuan di ruang publik maupun privat/digital). |
| **Inovasi & Orisinalitas** | **20%** | Kombinasi *Stealth UI* + *Quick Exit Zero-Trace* + *Cryptographic Chain-of-Custody* (SHA-256) + *Legal Dossier PDF* — pendekatan *security engineering* yang jarang ada di lomba mahasiswa. |
| **Urgensi Masalah** | **15%** | Berbasis data aktual CATAHU Komnas Perempuan & SIMFONI PPA mengenai tingginya kasus KBG/KBGO dan rendahnya pelaporan akibat ketakutan serta hilangnya bukti. |
| **UI/UX & Accessibility** | **10%** | *Trauma-informed design*, bebas *AI slop*, responsif penuh, dukungan *keyboard navigation*, kontras WCAG AA, dan mode ukuran teks. |
