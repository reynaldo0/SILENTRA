# DESIGN.md — Sistem Desain Anti-AI-Slop & Spesifikasi UI/UX
## SamarSafe (Vault Mode) & DapurHarian (Stealth Mode)

Dokumen ini menjadi panduan mutlak bagi *Frontend Engineer* dan *UI/UX Designer* agar tampilan website terlihat **seperti produk teknologi kelas dunia (setara Linear, Stripe, atau Notion Editorial)** — bersih, manusiawi, kredibel, dan **sama sekali tidak terlihat seperti template hasil generate AI**.

---

## 1. Manifesto Anti-AI-Slop (Aturan Keras Desain)

Tim **DILARANG KERAS** melakukan hal-hal berikut:
1. **DILARANG menggunakan palet klise AI:** Tidak ada gradien ungu-biru neon (`from-purple-600 to-indigo-600`), tidak ada latar gelap dengan bola cahaya buram (*glowing radial blobs*), tidak ada teks gradien mencolok.
2. **DILARANG menggunakan *Glassmorphism* berlebihan:** Jangan menumpuk `backdrop-blur` di setiap kartu. Gunakan permukaan solid dengan *border* tipis presisi (`1px solid`) dan bayangan halus natural.
3. **DILARANG memakai Emoji sebagai Ikon UI:** Jangan pernah menaruh 🔒, 📄, 🚨, atau 🍳 di tombol, menu, atau judul kartu. Gunakan sistem ikon vektor profesional yang seragam (`lucide-react`).
4. **DILARANG menggunakan Copywriting Generik AI:** Hindari kalimat klise seperti *"Revolusi keamanan digital berbasis teknologi mutakhir..."*. Gunakan bahasa Indonesia yang **hangat, singkat, lugas, dan tidak menghakimi**.
5. **DILARANG membuat *Card-in-Card* berlebihan:** Batasi kedalaman kontainer maksimal 2 tingkat agar layar lega (*generous whitespace*) dan tidak memicu kecemasan pengguna yang sedang stres.

---

## 2. Arsitektur Dual-Tema (*Dual-Identity Visual System*)

### A. Tema 1: Stealth Mode — "DapurHarian" (Halaman Kamuflase)
*Nuansa:* Editorial kuliner majalah modern (hangat, akrab, meyakinkan seperti portal resep sungguhan).

| Token | Hex | Kegunaan |
| :--- | :--- | :--- |
| `--stealth-bg` | `#FAF8F5` | Latar belakang utama (Warm Alabaster) |
| `--stealth-surface` | `#FFFFFF` | Permukaan kartu resep & input pencarian |
| `--stealth-ink` | `#1C1917` | Teks utama (Warm Charcoal / Stone-900) |
| `--stealth-muted` | `#57534E` | Teks sekunder, durasi masak, porsi (Stone-600) |
| `--stealth-border` | `#E7E5E4` | Garis pemisah tipis `1px` (Stone-200) |
| `--stealth-accent` | `#C2410C` | Aksen utama / tombol kategori (Terracotta) |
| `--stealth-tag-bg` | `#F5EFE6` | Latar label kategori masakan |

### B. Tema 2: Vault Mode — "SamarSafe" (Ruang Brankas Aman)
*Nuansa:* *Trauma-informed editorial minimalism* — tenang, terpercaya, klinis namun hangat, dan sangat mudah dibaca dalam kondisi panik.

| Token | Hex | Kegunaan |
| :--- | :--- | :--- |
| `--vault-bg` | `#F6F7F6` | Latar belakang utama (Calm Off-White) |
| `--vault-surface` | `#FFFFFF` | Kartu bukti, panel kronologi, sidebar |
| `--vault-ink` | `#0F172A` | Teks utama kontras tinggi (Slate-900) |
| `--vault-muted` | `#475569` | Label, metadata, deskripsi (Slate-600) |
| `--vault-border` | `#E2E8F0` | Garis pemisah tegas namun lembut (Slate-200) |
| `--vault-primary` | `#0F766E` | Warna utama kepercayaan & aksi (Deep Teal-700) |
| `--vault-primary-hover` | `#115E59` | Hover state tombol utama (Teal-800) |
| `--vault-primary-soft` | `#F0FDFA` | Latar halus untuk status terenkripsi/aktif |
| `--vault-verified` | `#15803D` | Status integritas SHA-256 terverifikasi (Green-700) |
| `--vault-warning` | `#B45309` | Label peringatan/risiko sedang (Amber-700) |
| `--vault-danger` | `#991B1B` | **KHUSUS** tombol *Quick Exit* & hapus permanen (Red-800) |

### Token CSS Siap Pakai (`frontend/src/app/globals.css`)
```css
:root {
  /* Stealth Mode: DapurHarian */
  --stealth-bg: #FAF8F5;
  --stealth-surface: #FFFFFF;
  --stealth-ink: #1C1917;
  --stealth-muted: #57534E;
  --stealth-border: #E7E5E4;
  --stealth-accent: #C2410C;
  --stealth-accent-hover: #9A3412;
  --stealth-tag-bg: #F5EFE6;

  /* Vault Mode: SamarSafe */
  --vault-bg: #F6F7F6;
  --vault-surface: #FFFFFF;
  --vault-ink: #0F172A;
  --vault-muted: #475569;
  --vault-border: #E2E8F0;
  --vault-primary: #0F766E;
  --vault-primary-hover: #115E59;
  --vault-primary-soft: #F0FDFA;
  --vault-verified: #15803D;
  --vault-verified-soft: #F0FDF4;
  --vault-warning: #B45309;
  --vault-warning-soft: #FFFBEB;
  --vault-danger: #991B1B;
  --vault-danger-hover: #7F1D1D;
  --vault-danger-soft: #FEF2F2;

  /* Radius & Elevation */
  --radius-sm: 6px;
  --radius-md: 10px;
  --radius-lg: 14px;
  --shadow-subtle: 0 1px 2px rgba(15, 23, 42, 0.04);
  --shadow-card: 0 4px 12px rgba(15, 23, 42, 0.05);
}

*:focus-visible {
  outline: 2px solid var(--vault-primary);
  outline-offset: 2px;
}

.evidence-blur {
  filter: blur(16px);
  transition: filter 200ms ease-out;
}

.evidence-blur[data-revealed="true"] {
  filter: blur(0);
}

html[data-text-scale="large"] {
  font-size: 112.5%;
}
```

---

## 3. Tipografi (*Typography System*)

Gunakan `next/font/google`:
1. **Stealth Display (Judul Resep):** `Newsreader` atau `Fraunces` (Serif editorial, bobot `500`, `600`).
2. **Primary UI & Body (Kedua Mode):** `Plus Jakarta Sans` (Sans-serif modern, bobot `400`, `500`, `600`, `700`).
3. **Technical / Cryptographic Data:** `JetBrains Mono` (Monospace, bobot `400`, `500`) — wajib untuk *hash* SHA-256, *UTC timestamp*, dan ID bukti.

---

## 4. Standar Ikonografi (`lucide-react`)

Seluruh proyek **WAJIB hanya menggunakan `lucide-react`** dengan `strokeWidth={1.75}`.

### Registri Ikon TypeScript (`frontend/src/lib/icon-map.ts`)
```ts
import {
  UtensilsCrossed, Search, Clock, ShieldCheck, LogOut, Lock,
  Fingerprint, UploadCloud, FileText, FileDown, BadgeCheck,
  ShieldAlert, CalendarDays, MapPin, PhoneCall, Scale, Eye,
  EyeOff, Trash2, Copy, Check, Type, Plus, ChevronRight, AlertTriangle,
} from "lucide-react";

export const ICON_STROKE_WIDTH = 1.75;

export const AppIcons = {
  // Stealth Mode (DapurHarian)
  stealthBrand: UtensilsCrossed,
  search: Search,
  cookTime: Clock,

  // Vault Core & Security
  vaultBrand: ShieldCheck,
  quickExit: LogOut,
  encrypted: Lock,
  hashFingerprint: Fingerprint,
  verified: BadgeCheck,
  tampered: ShieldAlert,
  warning: AlertTriangle,

  // Evidence & Chronology
  upload: UploadCloud,
  document: FileText,
  exportPdf: FileDown,
  calendar: CalendarDays,
  reveal: Eye,
  hide: EyeOff,
  delete: Trash2,
  copy: Copy,
  copied: Check,
  add: Plus,
  chevronRight: ChevronRight,

  // Support Router & Accessibility
  location: MapPin,
  phone: PhoneCall,
  legal: Scale,
  textScale: Type,
} as const;
```

---

## 5. Wireframe Struktural Utama

### Layar 1: Stealth Landing Page (`/` — DapurHarian)
```text
+-----------------------------------------------------------------------+
| [Logo: DapurHarian]    Resep Harian | Bahan Lokal | Tips Masak        |
+-----------------------------------------------------------------------+
|  Masakan Rumahan Sederhana untuk Setiap Hari                          |
|  [ Search Bar: "Cari resep, bahan, atau bumbu..."              (Cari) ]|
|   *Secret Trigger: Ketik PIN 6 digit (mis. 882910) -> Vault Mode*     |
+-----------------------------------------------------------------------+
|  [Semua]  [Sayur]  [Lauk Harian]  [Sambal]  [Cepat <20 Menit]         |
+-----------------------------------------------------------------------+
|  +------------------+  +------------------+  +------------------+     |
|  | [Foto Masakan]   |  | [Foto Masakan]   |  | [Foto Masakan]   |     |
|  | Sayur Asem Betawi|  | Soto Ayam Lamong.|  | Tempe Orek Basah |     |
|  | 25 mnt • 4 porsi |  | 40 mnt • 4 porsi |  | 15 mnt • 3 porsi |     |
|  +------------------+  +------------------+  +------------------+     |
+-----------------------------------------------------------------------+
```

### Layar 2: Vault Workspace (`/vault` — SamarSafe)
```text
+-----------------------------------------------------------------------+
| [SamarSafe]  ● Sesi Terenkripsi (AES-256)   [Aa]  [KELUAR CEPAT ESC2x]|
+------------------+----------------------------------------------------+
| NAVIGASI         |  RINGKASAN BRANKAS                                 |
| [Ringkasan]      |  +--------------+ +--------------+ +-------------+ |
| [Brankas Bukti]  |  | 6 Bukti      | | 4 Kejadian   | | 100% Utuh   | |
| [Kronologi]      |  | Terenkripsi  | | di Kronologi | | SHA-256     | |
| [Ekspor PDF]     |  +--------------+ +--------------+ +-------------+ |
| [Bantuan Hukum]  |                                                    |
| [Verifikasi]     |  BUKTI TERBARU (Pratinjau diburamkan otomatis)     |
| ---------------- |  +-----------------------------------------------+ |
| Privasi Aktif:   |  | [Blur] Screenshot_WA_Ancaman.png   [Tampilkan]| |
| Tanpa Cookies    |  | Kategori: KBGO • 24 Nov 2026 14:22 UTC        | |
| Auto-lock 10 mnt |  | SHA-256: 9f86d081884c7d65... [Salin]          | |
|                  |  +-----------------------------------------------+ |
+------------------+----------------------------------------------------+
```

---

## 6. Detail UX *Trauma-Informed* & Aksesibilitas

1. **Default Blur pada Pratinjau Bukti:** Foto/tangkapan layar wajib diburamkan default (`filter: blur(16px)`) dengan tombol *"Tampilkan"* untuk mencegah *re-traumatization* dan mencegah orang sekitar mengintip layar.
2. **Transisi Tenang:** Gunakan `framer-motion` dengan durasi singkat (`duration: 0.2`, `ease: "easeOut"`). Hindari efek *bounce* atau *confetti*.
3. **Empty State Suportif:** *"Ruang ini milik Anda dan terenkripsi penuh. Mulai simpan bukti pertama kapan pun Anda siap."*
4. **Sticky Quick Exit:** Tombol **Keluar Cepat** selalu menempel di *top bar* dengan area sentuh minimal `44x44px`.
