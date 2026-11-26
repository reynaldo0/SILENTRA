import type {
  AccessCodeItem,
  CaseHandoff,
  ChronologyEntry,
  EvidenceItem,
  MitraCaseDetail,
  Recipe,
  RecipeCategory,
  SupportOrganization,
} from "@/types/vault";

export const DEMO_VAULT_PIN = "882910";
export const DEMO_VAULT_PASSPHRASE = "samarsafe";

export const RECIPE_CATEGORIES: ReadonlyArray<"Semua" | RecipeCategory> = [
  "Semua",
  "Sayur",
  "Lauk Harian",
  "Sambal",
  "Cepat <20 Menit",
];

export const MOCK_RECIPES: Recipe[] = [
  {
    slug: "sayur-asem-betawi",
    title: "Sayur Asem Betawi Segar",
    category: "Sayur",
    region: "DKI Jakarta",
    cookTimeMinutes: 25,
    servings: 4,
    difficulty: "Mudah",
    summary:
      "Kuah bening asam segar dengan jagung manis, labu siam, kacang panjang, dan aroma terasi bakar yang pas untuk makan siang.",
    imageUrl: "/images/recipes/sayur-asem-betawi.jpg",
    imageAlt: "Semangkuk Sayur Asem Betawi hangat dengan jagung manis dan kacang panjang",
    ingredients: [
      "1 buah jagung manis, potong 4 bagian",
      "1 buah labu siam ukuran sedang, potong dadu",
      "8 lonjor kacang panjang, potong 4 cm",
      "50 gram kacang tanah kupas",
      "1 genggam daun melinjo dan 30 gram buah melinjo",
      "2 lembar daun salam",
      "3 cm lengkuas, memarkan",
      "3 sdm air asam jawa pekat",
      "1,5 liter air bersih",
    ],
    seasonings: [
      "6 siung bawang merah",
      "3 siung bawang putih",
      "3 buah cabai merah keriting",
      "3 butir kemiri sangrai",
      "1 sdt terasi bakar",
      "1,5 sdt garam dan 1 sdm gula merah sisir",
    ],
    steps: [
      "Didihkan air bersama kacang tanah, buah melinjo, daun salam, dan lengkuas hingga setengah empuk sekitar 10 menit.",
      "Haluskan bawang merah, bawang putih, cabai merah, kemiri, dan terasi bakar, lalu masukkan ke dalam panci.",
      "Masukkan potongan jagung manis dan labu siam, masak dengan api sedang hingga sayuran mulai lunak.",
      "Tambahkan kacang panjang, daun melinjo, air asam jawa, garam, dan gula merah. Aduk perlahan.",
      "Koreksi rasa asam, manis, dan gurih. Angkat saat kacang panjang masih berwarna hijau segar dan sajikan hangat.",
    ],
    kitchenTip:
      "Masukkan daun melinjo dan kacang panjang paling akhir sekitar 3 menit sebelum kompor dimatikan agar teksturnya tetap renyah dan kuah tidak keruh.",
  },
  {
    slug: "soto-ayam-lamongan",
    title: "Soto Ayam Lamongan Koya Gurih",
    category: "Lauk Harian",
    region: "Jawa Timur",
    cookTimeMinutes: 40,
    servings: 4,
    difficulty: "Sedang",
    summary:
      "Kuah kuning aromatik dengan suwiran ayam kampung, soun lembut, taburan koya kerupuk udang, dan perasan jeruk nipis.",
    imageUrl: "/images/recipes/soto-ayam-lamongan.jpg",
    imageAlt: "Soto Ayam Lamongan kuah kuning dengan suwiran ayam, telur rebus, dan jeruk nipis",
    ingredients: [
      "500 gram dada dan paha ayam, cuci bersih",
      "100 gram soun, seduh air panas hingga lunak",
      "100 gram kol, iris halus",
      "2 butir telur rebus, belah dua",
      "2 batang serai, memarkan",
      "4 lembar daun jeruk purut",
      "2 liter air untuk kaldu",
      "4 keping kerupuk udang goreng dan 2 sdm bawang putih goreng (untuk bubuk koya)",
    ],
    seasonings: [
      "8 siung bawang merah",
      "5 siung bawang putih",
      "4 butir kemiri sangrai",
      "3 cm kunyit bakar",
      "2 cm jahe",
      "1 sdt ketumbar bubuk dan 1/2 sdt merica bubuk",
      "2 sdt garam dan 1 sdt gula pasir",
    ],
    steps: [
      "Rebus ayam dalam 2 liter air dengan api kecil hingga keluar kaldu bening. Angkat ayam, tiriskan, lalu goreng sebentar dan suwir-suwir.",
      "Tumis bumbu halus bersama serai dan daun jeruk hingga harum dan matang sempurna agar tidak bau langu.",
      "Masukkan tumisan bumbu ke dalam panci kaldu ayam, bumbui dengan garam dan gula, lalu didihkan kembali 10 menit.",
      "Haluskan kerupuk udang goreng bersama bawang putih goreng menggunakan blender kering hingga menjadi bubuk koya.",
      "Tata soun, kol, suwiran ayam, dan telur di mangkuk. Siram kuah panas, taburi koya, daun bawang, dan sajikan bersama jeruk nipis.",
    ],
    kitchenTip:
      "Membakar kunyit sebentar di atas api sebelum dihaluskan membuat warna kuah lebih cerah alami dan menghilangkan aroma mentah kunyit.",
  },
  {
    slug: "tempe-orek-basah",
    title: "Tempe Orek Basah Kecap Manis",
    category: "Cepat <20 Menit",
    region: "Jawa Tengah",
    cookTimeMinutes: 15,
    servings: 3,
    difficulty: "Mudah",
    summary:
      "Potongan tempe gurih berbalut bumbu kecap manis legit, irisan cabai merah, dan aroma daun salam untuk lauk harian praktis.",
    imageUrl: "/images/recipes/tempe-orek-basah.jpg",
    imageAlt: "Tempe Orek Basah kecap manis dengan irisan cabai merah di piring keramik",
    ingredients: [
      "1 papan tempe (300 gram), potong dadu kecil",
      "4 sdm kecap manis",
      "100 ml air matang",
      "2 lembar daun salam",
      "2 cm lengkuas, memarkan",
      "3 sdm minyak goreng untuk menumis",
    ],
    seasonings: [
      "5 siung bawang merah, iris tipis",
      "3 siung bawang putih, iris tipis",
      "3 buah cabai merah besar, iris serong",
      "2 buah cabai hijau keriting, iris serong",
      "1/2 sdt garam, 1/4 sdt merica, dan 1 sdt gula merah",
    ],
    steps: [
      "Goreng potongan tempe setengah matang hingga permukaannya sedikit berkulit, lalu angkat dan tiriskan.",
      "Panaskan 3 sdm minyak, tumis bawang merah dan bawang putih hingga layu dan harum.",
      "Masukkan cabai merah, cabai hijau, daun salam, dan lengkuas, aduk cepat hingga layu.",
      "Masukkan tempe, tuang air dan kecap manis, lalu tambahkan garam, merica, dan gula merah.",
      "Masak dengan api kecil hingga bumbu meresap dan kuah menyusut menjadi karamel lembut. Sajikan hangat.",
    ],
    kitchenTip:
      "Gunakan tempe yang sudah matang merata (bukan terlalu baru) agar tidak mudah hancur saat diaduk bersama kuah kecap.",
  },
  {
    slug: "sambal-matah-bali",
    title: "Sambal Matah Bali Segar",
    category: "Sambal",
    region: "Bali",
    cookTimeMinutes: 10,
    servings: 4,
    difficulty: "Mudah",
    summary:
      "Sambal mentah khas Bali berbahan irisan bawang merah, cabai rawit, serai muda, dan daun jeruk disiram minyak kelapa hangat.",
    imageUrl: "/images/recipes/sambal-matah-bali.jpg",
    imageAlt: "Sambal Matah Bali segar dengan irisan bawang merah, cabai rawit, dan serai",
    ingredients: [
      "10 siung bawang merah, iris tipis",
      "8 buah cabai rawit merah, iris bulat tipis",
      "3 batang serai bagian putihnya saja, iris sangat tipis",
      "5 lembar daun jeruk purut, buang tulang daun lalu iris halus",
      "1 buah jeruk limau, ambil airnya",
      "5 sdm minyak kelapa atau minyak sayur bersih",
    ],
    seasonings: [
      "1/2 sdt terasi bakar, hancurkan",
      "1/2 sdt garam halus",
      "1/4 sdt gula pasir",
    ],
    steps: [
      "Campurkan irisan bawang merah, cabai rawit, serai, dan daun jeruk dalam mangkuk tahan panas.",
      "Tambahkan terasi bakar, garam, dan gula pasir, lalu remas ringan menggunakan sendok agar aromanya keluar.",
      "Panaskan minyak kelapa hingga benar-benar panas, kemudian siramkan langsung ke atas campuran bahan.",
      "Aduk merata, tunggu suhu sedikit turun, lalu kucurkan air perasan jeruk limau.",
      "Sajikan segera sebagai pelengkap ayam goreng, ikan bakar, atau telur dadar hangat.",
    ],
    kitchenTip:
      "Peras jeruk limau setelah minyak tidak lagi mendesis agar rasa segarnya tetap tajam dan tidak berubah pahit.",
  },
  {
    slug: "tumis-kangkung-terasi",
    title: "Tumis Kangkung Terasi Bawang Putih",
    category: "Sayur",
    region: "Nusantara",
    cookTimeMinutes: 12,
    servings: 3,
    difficulty: "Mudah",
    summary:
      "Kangkung hijau renyah yang dimasak cepat dengan api besar bersama bawang putih geprek, cabai merah, dan terasi udang.",
    imageUrl: "/images/recipes/tumis-kangkung-terasi.jpg",
    imageAlt: "Tumis Kangkung Terasi hijau segar dengan irisan cabai merah",
    ingredients: [
      "2 ikat kangkung segar, petiki daun dan batang mudanya, cuci bersih",
      "50 ml air hangat",
      "1 sdm saus tiram",
      "2 sdm minyak goreng",
    ],
    seasonings: [
      "4 siung bawang putih, cincang kasar",
      "4 siung bawang merah, iris tipis",
      "3 buah cabai merah keriting, iris serong",
      "1/2 sdt terasi udang matang",
      "1/2 sdt garam dan 1/4 sdt gula pasir",
    ],
    steps: [
      "Panaskan wajan dengan api besar, tuang minyak, lalu tumis bawang putih, bawang merah, dan terasi hingga wangi.",
      "Masukkan irisan cabai merah, aduk 15 detik hingga layu.",
      "Masukkan kangkung sekaligus, tuang saus tiram, garam, gula, dan air hangat di pinggir wajan.",
      "Aduk cepat selama 1,5 hingga 2 menit saja sampai daun layu tetapi batang tetap renyah.",
      "Segera matikan api dan pindahkan ke piring saji agar kangkung tidak menghitam.",
    ],
    kitchenTip:
      "Pastikan wajan sudah cukup panas sebelum kangkung masuk agar proses memasak sangat singkat dan warna hijau daun tetap cerah.",
  },
  {
    slug: "ayam-goreng-lengkuas",
    title: "Ayam Goreng Lengkuas Rempah",
    category: "Lauk Harian",
    region: "Jawa Barat",
    cookTimeMinutes: 45,
    servings: 4,
    difficulty: "Sedang",
    summary:
      "Ayam ungkep empuk penuh rempah dengan taburan serundeng parutan lengkuas renyah dan harum yang cocok jadi stok lauk.",
    imageUrl: "/images/recipes/ayam-goreng-lengkuas.jpg",
    imageAlt: "Ayam Goreng Lengkuas keemasan dengan taburan serundeng lengkuas renyah",
    ingredients: [
      "800 gram ayam potong 8 bagian",
      "150 gram lengkuas muda, parut kasar",
      "3 lembar daun salam",
      "4 lembar daun jeruk",
      "2 batang serai, memarkan",
      "400 ml air kelapa atau air biasa",
      "Minyak goreng secukupnya",
    ],
    seasonings: [
      "6 siung bawang merah",
      "5 siung bawang putih",
      "4 butir kemiri sangrai",
      "2 cm kunyit",
      "1 sdm ketumbar sangrai",
      "1,5 sdt garam dan 1 sdt gula pasir",
    ],
    steps: [
      "Haluskan semua bumbu, lalu campurkan dengan ayam, parutan lengkuas, daun salam, daun jeruk, serai, dan air dalam wajan.",
      "Ungkep ayam dengan api sedang-kecil selama 25–30 menit hingga ayam empuk dan air menyusut habis.",
      "Pisahkan potongan ayam dari ampas parutan lengkuas agar tidak mudah gosong saat digoreng.",
      "Goreng ayam dalam minyak panas hingga berwarna kuning keemasan, angkat dan tiriskan.",
      "Goreng sisa parutan lengkuas dengan api kecil sambil diaduk hingga kering keemasan, tiriskan di tisu dapur, lalu taburkan di atas ayam.",
    ],
    kitchenTip:
      "Gunakan lengkuas yang masih agak muda agar seratnya mudah diparut dan menghasilkan kremesan yang gurih serta tidak keras.",
  },
  {
    slug: "telur-dadar-padang",
    title: "Telur Dadar Padang Tebal & Gurih",
    category: "Cepat <20 Menit",
    region: "Sumatera Barat",
    cookTimeMinutes: 15,
    servings: 3,
    difficulty: "Mudah",
    summary:
      "Telur dadar tebal padat khas rumah makan Minang dengan daun kunyit, daun bawang, dan cabai giling yang aromatik.",
    imageUrl: "/images/recipes/telur-dadar-padang.jpg",
    imageAlt: "Potongan Telur Dadar Padang tebal kecokelatan dengan irisan daun bawang",
    ingredients: [
      "4 butir telur ayam (atau campuran telur bebek)",
      "2 sdm tepung beras, larutkan dengan 2 sdm air",
      "2 batang daun bawang, iris halus",
      "1 lembar daun kunyit muda, iris sangat halus",
      "2 lembar daun jeruk, iris halus",
      "5 sdm minyak goreng",
    ],
    seasonings: [
      "4 siung bawang merah, iris tipis",
      "2 siung bawang putih, haluskan",
      "1,5 sdm cabai merah giling halus",
      "1/2 sdt garam dan 1/4 sdt merica bubuk",
    ],
    steps: [
      "Kocok lepas telur bersama larutan tepung beras, garam, merica, bawang putih, dan cabai giling hingga berbusa halus.",
      "Masukkan irisan bawang merah, daun bawang, daun kunyit, dan daun jeruk, lalu aduk rata.",
      "Panaskan minyak di wajan cekung kecil atau teflon berdiameter 18 cm dengan api sedang-kecil.",
      "Tuang adonan telur, tutup wajan, dan masak selama 4–5 menit hingga bagian bawah kecokelatan dan pinggirnya kokoh.",
      "Balik telur secara hati-hati, masak sisi lainnya selama 3 menit hingga matang sampai ke tengah. Angkat, tiriskan, dan potong segitiga.",
    ],
    kitchenTip:
      "Memakai wajan berdiameter kecil dengan api sedang-kecil adalah kunci agar telur dadar mengembang tebal tanpa gosong di luar.",
  },
  {
    slug: "sambal-terasi-tomat",
    title: "Sambal Terasi Tomat Goreng",
    category: "Sambal",
    region: "Jawa",
    cookTimeMinutes: 15,
    servings: 5,
    difficulty: "Mudah",
    summary:
      "Sambal rumahan klasik dengan perpaduan tomat merah matang, cabai rawit, terasi udang, dan gula merah yang seimbang.",
    imageUrl: "/images/recipes/sambal-terasi-tomat.jpg",
    imageAlt: "Sambal Terasi Tomat Goreng di atas cobek batu bersama potongan jeruk limau",
    ingredients: [
      "2 buah tomat merah matang, belah empat",
      "10 buah cabai merah keriting",
      "6 buah cabai rawit merah (sesuaikan selera)",
      "6 siung bawang merah",
      "3 siung bawang putih",
      "1 sdt terasi udang berkualitas",
      "3 sdm minyak goreng",
    ],
    seasonings: [
      "1 sdt gula merah sisir",
      "1/2 sdt garam",
      "1 buah jeruk limau (opsional saat penyajian)",
    ],
    steps: [
      "Belah cabai sedikit agar tidak meletup saat digoreng. Panaskan minyak dengan api sedang.",
      "Goreng bawang merah, bawang putih, cabai, tomat, dan terasi hingga layu dan harum sekitar 4 menit.",
      "Angkat seluruh bahan, tiriskan minyaknya, lalu pindahkan ke cobek.",
      "Tambahkan garam dan gula merah, ulek kasar hingga tekstur menyatu sesuai selera.",
      "Sajikan langsung di cobek dengan perasan jeruk limau bersama lalapan dan lauk goreng.",
    ],
    kitchenTip:
      "Jika ingin sambal tahan lebih lama di kulkas (2–3 hari), tumis kembali hasil ulekan dengan 1 sdm minyak selama 2 menit hingga minyak terpisah.",
  },
];

export function getRecipeBySlug(slug: string): Recipe | undefined {
  return MOCK_RECIPES.find((recipe) => recipe.slug === slug);
}

// Data realistis awal untuk Vault Mode (selaras dengan auto-seed backend)
export const MOCK_EVIDENCES: EvidenceItem[] = [
  {
    id: "evd-1",
    evidenceCode: "EVD-2026-0041",
    originalFilename: "Screenshot_WA_Ancaman_24Nov.png",
    mimeType: "image/png",
    fileSizeBytes: 842190,
    sha256Hash:
      "9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08",
    category: "KBGO",
    description:
      "Tangkapan layar 6 pesan beruntun berisi ancaman penyebaran foto pribadi ke rekan kerja apabila permintaan bertemu ditolak.",
    sealedAtUtc: "2026-11-24T07:22:14Z",
  },
  {
    id: "evd-2",
    evidenceCode: "EVD-2026-0042",
    originalFilename: "Rekaman_Telepon_Intimidasi_22Nov.mp3",
    mimeType: "audio/mpeg",
    fileSizeBytes: 2418900,
    sha256Hash:
      "4b227777d4dd1fc61c6f884f48641d02b4d121d3fd328cb08b5531fcacdabf8a",
    category: "Verbal",
    description:
      "Rekaman panggilan suara berdurasi 2 menit 14 detik berisi intimidasi verbal dan larangan menceritakan kejadian kepada keluarga.",
    sealedAtUtc: "2026-11-22T14:08:51Z",
  },
  {
    id: "evd-3",
    evidenceCode: "EVD-2026-0043",
    originalFilename: "Catatan_Medis_Klinik_Tebet_20Nov.pdf",
    mimeType: "application/pdf",
    fileSizeBytes: 1205440,
    sha256Hash:
      "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
    category: "Fisik",
    description:
      "Salinan catatan pemeriksaan medis awal memar pada lengan kanan atas di Klinik Pratama Tebet.",
    sealedAtUtc: "2026-11-20T11:45:03Z",
  },
  {
    id: "evd-4",
    evidenceCode: "EVD-2026-0044",
    originalFilename: "Mutasi_Transfer_Paksaan_15Nov.pdf",
    mimeType: "application/pdf",
    fileSizeBytes: 412880,
    sha256Hash:
      "7d865e959b2466918c9863afca942d0fb89d7c9ac0c99bafc3749504ded97730",
    category: "Finansial",
    description:
      "Bukti mutasi rekening sebesar Rp 3.500.000 yang ditransfer di bawah tekanan ancaman mempermalukan di tempat kerja.",
    sealedAtUtc: "2026-11-15T09:12:40Z",
  },
];

export const MOCK_CHRONOLOGY: ChronologyEntry[] = [
  {
    id: "chr-1",
    incidentDate: "2026-11-24T07:10:00Z",
    locationText: "Pesan Singkat (WhatsApp)",
    perpetratorLabel: "Inisial R (Mantan Pasangan)",
    category: "KBGO",
    title: "Ancaman penyebaran foto pribadi jika menolak bertemu",
    narrative:
      "Menerima 6 pesan beruntun yang mengancam akan menyebarkan foto pribadi ke rekan kantor apabila permintaan bertemu di luar jam kerja ditolak.",
    linkedEvidenceId: "evd-1",
    createdAt: "2026-11-24T07:25:00Z",
  },
  {
    id: "chr-2",
    incidentDate: "2026-11-22T14:00:00Z",
    locationText: "Panggilan Telepon",
    perpetratorLabel: "Inisial R (Mantan Pasangan)",
    category: "Verbal",
    title: "Intimidasi verbal melalui panggilan telepon berulang",
    narrative:
      "Pelaku menghubungi dari nomor tidak dikenal sebanyak 4 kali dalam 30 menit dan melontarkan ancaman agar tidak menceritakan kejadian kepada keluarga.",
    linkedEvidenceId: "evd-2",
    createdAt: "2026-11-22T14:15:00Z",
  },
  {
    id: "chr-3",
    incidentDate: "2026-11-20T09:30:00Z",
    locationText: "Area Parkir Stasiun Tebet, Jakarta Selatan",
    perpetratorLabel: "Inisial R (Mantan Pasangan)",
    category: "Fisik",
    title: "Penarikan paksa lengan kanan saat hendak pulang kerja",
    narrative:
      "Pelaku menghadang di pintu keluar stasiun dan menarik lengan kanan secara paksa hingga menimbulkan memar. Pemeriksaan dilakukan di Klinik Pratama Tebet dua jam kemudian.",
    linkedEvidenceId: "evd-3",
    createdAt: "2026-11-20T12:00:00Z",
  },
  {
    id: "chr-4",
    incidentDate: "2026-11-15T08:50:00Z",
    locationText: "Aplikasi Mobile Banking & Pesan Singkat",
    perpetratorLabel: "Inisial R (Mantan Pasangan)",
    category: "Finansial",
    title: "Pemaksaan transfer dana dengan ancaman intimidasi",
    narrative:
      "Dipaksa mengirimkan dana Rp 3.500.000 dengan ancaman akan mendatangi tempat kerja dan membuat keributan di hadapan atasan.",
    linkedEvidenceId: "evd-4",
    createdAt: "2026-11-15T09:30:00Z",
  },
];

export const MOCK_SUPPORT_DIRECTORY: SupportOrganization[] = [
  {
    id: "sup-1",
    organizationName: "SAPA 129 (KemenPPPA)",
    serviceType: "Darurat",
    province: "Nasional",
    city: "Seluruh Indonesia",
    contactPhone: "129 / 08111-129-129",
    contactUrl: "https://kemenpppa.go.id",
    operatingHours: "24 Jam",
    isVerified: true,
    description:
      "Layanan Sahabat Perempuan dan Anak resmi Kementerian PPPA untuk pengaduan cepat, penjangkauan, dan rujukan darurat.",
  },
  {
    id: "sup-2",
    organizationName: "Komnas Perempuan",
    serviceType: "Bantuan Hukum",
    province: "Nasional",
    city: "Jakarta Pusat",
    contactPhone: "(021) 3903963",
    contactUrl: "https://komnasperempuan.go.id",
    operatingHours: "Senin–Jumat 09.00–16.00 WIB",
    isVerified: true,
    description:
      "Unit pengaduan dan rujukan nasional bagi penyintas kekerasan berbasis gender.",
  },
  {
    id: "sup-3",
    organizationName: "SAFEnet (Aduan KBGO)",
    serviceType: "KBGO",
    province: "Nasional",
    city: "Seluruh Indonesia",
    contactPhone: "Formulir Daring",
    contactUrl: "https://aduan.safenet.or.id",
    operatingHours: "Daring 24 Jam",
    isVerified: true,
    description:
      "Pendampingan khusus kasus Kekerasan Berbasis Gender Online, keamanan digital, dan penurunan konten non-konsensual.",
  },
  {
    id: "sup-4",
    organizationName: "LBH APIK Jakarta",
    serviceType: "Bantuan Hukum",
    province: "DKI Jakarta",
    city: "Jakarta Timur",
    contactPhone: "0813-8882-2669",
    contactUrl: "https://lbhapik.org",
    operatingHours: "Senin–Jumat 09.00–17.00 WIB",
    isVerified: true,
    description:
      "Lembaga Bantuan Hukum yang menyediakan konsultasi dan pendampingan hukum gratis bagi perempuan penyintas.",
  },
  {
    id: "sup-5",
    organizationName: "UPTD PPA Jawa Tengah",
    serviceType: "Psikologis",
    province: "Jawa Tengah",
    city: "Semarang",
    contactPhone: "(024) 76632519",
    contactUrl: "https://dp3ap2kb.jatengprov.go.id",
    operatingHours: "Senin–Jumat 08.00–15.30 WIB",
    isVerified: true,
    description:
      "Unit Pelaksana Teknis Daerah Perlindungan Perempuan dan Anak untuk layanan konseling psikologis, mediasi, dan rumah aman.",
  },
  {
    id: "sup-6",
    organizationName: "Yayasan Pulih Jakarta",
    serviceType: "Psikologis",
    province: "DKI Jakarta",
    city: "Jakarta Selatan",
    contactPhone: "0811-8436-633",
    contactUrl: "https://yayasanpulih.org",
    operatingHours: "Senin–Sabtu 09.00–17.00 WIB",
    isVerified: false,
    description:
      "Layanan konseling psikologis berperspektif pemulihan trauma bagi penyintas kekerasan berbasis gender.",
  },
];

export const MOCK_HANDOFFS: CaseHandoff[] = [
  {
    id: "hnd-1",
    caseCode: "CASE-2026-0411",
    partnerOrgId: "sup-4",
    partnerOrgName: "LBH APIK Jakarta",
    survivorAlias: "melati-aman",
    status: "COUNSELING",
    sharedEvidenceIds: ["evd-1", "evd-2", "evd-3"],
    includeChronology: true,
    survivorNote:
      "Saya membutuhkan pendampingan hukum dan arahan untuk langkah perlindungan diri tanpa diketahui pihak kantor.",
    createdAt: "2026-11-24T08:00:00Z",
    updatedAt: "2026-11-24T10:30:00Z",
    notes: [
      {
        id: "note-1",
        handoffId: "hnd-1",
        senderRole: "CASE_WORKER",
        senderLabel: "Advokat Rina Kartika — LBH APIK",
        message:
          "Halo melati-aman, berkas bukti EVD-2026-0041 hingga 0043 serta kronologi sudah kami terima dalam kondisi utuh. Apakah Anda bersedia menjadwalkan sesi konsultasi daring 30 menit besok pukul 14.00 WIB?",
        createdAt: "2026-11-24T09:15:00Z",
      },
      {
        id: "note-2",
        handoffId: "hnd-1",
        senderRole: "SURVIVOR",
        senderLabel: "melati-aman",
        message:
          "Bersedia Bu, besok pukul 14.00 WIB saya sedang berada di tempat yang aman. Mohon diarahkan juga apakah catatan klinik sudah cukup untuk langkah awal.",
        createdAt: "2026-11-24T09:48:00Z",
      },
      {
        id: "note-3",
        handoffId: "hnd-1",
        senderRole: "CASE_WORKER",
        senderLabel: "Advokat Rina Kartika — LBH APIK",
        message:
          "Baik, jadwal konsultasi kami kunci untuk besok 14.00 WIB. Catatan klinik sangat membantu sebagai bukti pendukung awal, dan besok kami bantu siapkan surat pengantar resmi apabila Anda memutuskan melapor.",
        createdAt: "2026-11-24T10:30:00Z",
      },
    ],
  },
  {
    id: "hnd-2",
    caseCode: "CASE-2026-0418",
    partnerOrgId: "sup-3",
    partnerOrgName: "SAFEnet (Aduan KBGO)",
    survivorAlias: "melati-aman",
    status: "IN_REVIEW",
    sharedEvidenceIds: ["evd-1"],
    includeChronology: true,
    survivorNote:
      "Mohon pendampingan keamanan digital untuk mencegah penyebaran foto pribadi melalui WhatsApp dan media sosial.",
    createdAt: "2026-11-24T08:40:00Z",
    updatedAt: "2026-11-24T11:10:00Z",
    notes: [
      {
        id: "note-4",
        handoffId: "hnd-2",
        senderRole: "CASE_WORKER",
        senderLabel: "Dimas Pratama — SAFEnet",
        message:
          "Laporan ancaman KBGO Anda sudah masuk antrean prioritas kami. Pastikan autentikasi dua langkah pada seluruh akun media sosial sudah aktif sementara kami menyiapkan jalur pelaporan platform.",
        createdAt: "2026-11-24T11:10:00Z",
      },
    ],
  },
];

const SENJA_EVIDENCE: EvidenceItem = {
  id: "evd-5",
  evidenceCode: "EVD-2026-0051",
  originalFilename: "Screenshot_DM_Penguntitan_23Nov.png",
  mimeType: "image/png",
  fileSizeBytes: 621400,
  sha256Hash:
    "b5bb9d8014a0f9b1d61e21e796d78dccdf1352f23cd32812f4850b878ae4944c",
  category: "KBGO",
  description:
    "Tangkapan layar pesan langsung dari 3 akun palsu yang menyebutkan alamat kos dan jam pulang kerja secara rinci.",
  sealedAtUtc: "2026-11-23T12:18:00Z",
};

const SENJA_CHRONOLOGY: ChronologyEntry = {
  id: "chr-5",
  incidentDate: "2026-11-23T11:45:00Z",
  locationText: "Media Sosial (Instagram DM)",
  perpetratorLabel: "Akun anonim diduga mantan rekan kerja",
  category: "KBGO",
  title: "Penguntitan digital dan penyebaran informasi lokasi kos",
  narrative:
    "Tiga akun anonim mengirimkan foto depan gerbang kos beserta pesan ancaman jika tidak membalas telepon dalam 24 jam.",
  linkedEvidenceId: "evd-5",
  createdAt: "2026-11-23T12:25:00Z",
};

export const MOCK_MITRA_CASE_DETAILS: MitraCaseDetail[] = [
  {
    ...MOCK_HANDOFFS[0]!,
    sharedEvidences: MOCK_EVIDENCES.slice(0, 3),
    chronologyEntries: MOCK_CHRONOLOGY.slice(0, 3),
  },
  {
    id: "hnd-3",
    caseCode: "CASE-2026-0422",
    partnerOrgId: "sup-4",
    partnerOrgName: "LBH APIK Jakarta",
    survivorAlias: "senja-teduh",
    status: "IN_REVIEW",
    sharedEvidenceIds: ["evd-5"],
    includeChronology: true,
    survivorNote:
      "Mohon bantuan arahan hukum terkait penguntitan daring dan ancaman penyebaran alamat tempat tinggal saya.",
    createdAt: "2026-11-23T13:10:00Z",
    updatedAt: "2026-11-23T15:05:00Z",
    notes: [
      {
        id: "note-5",
        handoffId: "hnd-3",
        senderRole: "CASE_WORKER",
        senderLabel: "Advokat Rina Kartika — LBH APIK",
        message:
          "Terima kasih sudah menghubungi LBH APIK. Tim kami sedang meninjau tangkapan layar penguntitan Anda dan segera mengirimkan panduan pengamanan awal.",
        createdAt: "2026-11-23T15:05:00Z",
      },
    ],
    sharedEvidences: [SENJA_EVIDENCE],
    chronologyEntries: [SENJA_CHRONOLOGY],
  },
  {
    ...MOCK_HANDOFFS[1]!,
    sharedEvidences: [MOCK_EVIDENCES[0]!],
    chronologyEntries: [MOCK_CHRONOLOGY[0]!],
  },
  {
    id: "hnd-4",
    caseCode: "CASE-2026-0398",
    partnerOrgId: "sup-5",
    partnerOrgName: "UPTD PPA Jawa Tengah",
    survivorAlias: "senja-teduh",
    status: "LEGAL_ACTION",
    sharedEvidenceIds: ["evd-5"],
    includeChronology: true,
    survivorNote:
      "Membutuhkan pendampingan psikologis dan rujukan rumah aman sementara.",
    createdAt: "2026-11-19T10:00:00Z",
    updatedAt: "2026-11-22T16:20:00Z",
    notes: [
      {
        id: "note-6",
        handoffId: "hnd-4",
        senderRole: "CASE_WORKER",
        senderLabel: "Siti Rahmawati — UPTD PPA Jateng",
        message:
          "Pendampingan psikologis sesi pertama selesai dilaksanakan. Berkas rujukan pendampingan hukum lanjutan sudah disiapkan sesuai persetujuan Anda.",
        createdAt: "2026-11-22T16:20:00Z",
      },
    ],
    sharedEvidences: [SENJA_EVIDENCE],
    chronologyEntries: [SENJA_CHRONOLOGY],
  },
];

export const MOCK_ACCESS_CODES: AccessCodeItem[] = [
  {
    id: "code-1",
    code: "SAPA129",
    partnerOrgId: "sup-1",
    issuedBy: "SAPA 129 (KemenPPPA)",
    isActive: true,
    usedCount: 14,
    createdAt: "2026-10-01T08:00:00Z",
  },
  {
    id: "code-2",
    code: "LBHAPIK",
    partnerOrgId: "sup-4",
    issuedBy: "LBH APIK Jakarta",
    isActive: true,
    usedCount: 9,
    createdAt: "2026-10-05T08:00:00Z",
  },
  {
    id: "code-3",
    code: "SAFENET",
    partnerOrgId: "sup-3",
    issuedBy: "SAFEnet (Aduan KBGO)",
    isActive: true,
    usedCount: 11,
    createdAt: "2026-10-08T08:00:00Z",
  },
  {
    id: "code-4",
    code: "UPTDPPA",
    partnerOrgId: "sup-5",
    issuedBy: "UPTD PPA Jawa Tengah",
    isActive: true,
    usedCount: 6,
    createdAt: "2026-10-12T08:00:00Z",
  },
  {
    id: "code-5",
    code: "SEVENTX2026",
    partnerOrgId: null,
    issuedBy: "Evaluasi SEVENT X",
    isActive: true,
    usedCount: 3,
    createdAt: "2026-11-01T08:00:00Z",
  },
];
