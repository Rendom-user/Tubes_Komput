export type TapInNavLink = {
  label: string;
  href: string;
};

export type TapInHeroScenario = {
  label: string;
  contextLabel: string;
  alert: string;
  replyTitle: string;
  reply: string;
  replyLinkLabel: string;
  replyLinkHref: string;
  statusPill: string;
};

export type TapInPillar = {
  name: string;
  subtitle: string;
  style: "serif" | "mono" | "pill" | "round" | "heavy" | "editorial";
};

export type TapInWorkflowPanel = "scan" | "context" | "borrow" | "offline";

export type TapInWorkflowStep = {
  title: string;
  text: string;
  panel: TapInWorkflowPanel;
};

export type SampleBookStatus = "AVAILABLE" | "BORROWED" | "READING_ROOM_ONLY";

export type SampleCopyItem = {
  code: string;
  title: string;
  author: string;
  shelfLocation: string;
  status: SampleBookStatus;
};

export type ContextPolicyItem = {
  id: string;
  title: string;
  description: string;
  defaultOn: boolean;
};

export type TargetStatItem = {
  note: string;
  strikeNote?: boolean;
  value: string;
  label: string;
  detail: string;
};

export const LANDING_IMAGES = {
  hero: "/images/tapin-library-hero.png",
  canvas: "/images/tapin-library-shelves.jpg",
  cta: "/images/tapin-library-evening.jpg",
} as const;

export const TAPIN_RIDGES = [
  "#d9e3d5",
  "#eef2e6",
  "#b4c6b2",
  "#83a28b",
  "#4c775e",
  "#1e4233",
];

export const TAPIN_NIGHT_RIDGES = [
  "#1c3328",
  "#0f1f18",
  "#264636",
  "#1d372b",
  "#152920",
  "#0c1913",
];

export const LANDING_NAV_LINKS: TapInNavLink[] = [
  { label: "Tentang", href: "#tentang" },
  { label: "Alur Sistem", href: "#produk" },
  { label: "Karakteristik", href: "#karakteristik" },
  { label: "Bantuan", href: "#bantuan" },
  { label: "Mulai", href: "#mulai" },
];

export const HERO_SCENARIOS: TapInHeroScenario[] = [
  {
    label: "Pinjam di Rak",
    contextLabel: "DI RAK PERPUSTAKAAN · LT. 2",
    alert: "Stiker NFC pada 'Clean Architecture' (BK-2026-001) baru saja ditempelkan.",
    replyTitle: "TAPIN · BUKU TERSEDIA",
    reply:
      "Eksemplar tersedia di Rak A-12. Konfirmasi pinjam mandiri langsung mencatat tenggat otomatis.",
    replyLinkLabel: "Lihat alur lengkap",
    replyLinkHref: "#produk",
    statusPill: "NFC NTAG213 / QR terbaca · zero-form input",
  },
  {
    label: "Pengembalian",
    contextLabel: "RAK PENGEMBALIAN MANDIRI",
    alert: "Buku selesai dibaca. Mahasiswa memindai QR code di bagian dalam sampul.",
    replyTitle: "TAPIN · DIKEMBALIKAN",
    reply:
      "Server menutup pinjaman aktif, memperbarui status kembali Tersedia, dan mencatat lokasi rak.",
    replyLinkLabel: "Cek validasi server",
    replyLinkHref: "#produk",
    statusPill: "Status sirkulasi diperbarui di PostgreSQL",
  },
  {
    label: "Mode Offline",
    contextLabel: "SINYAL LEMAH DI RUANG BACA",
    alert: "Koneksi internet terputus saat mahasiswa mengonfirmasi peminjaman buku.",
    replyTitle: "TAPIN · ANTREAN MENUNGGU",
    reply:
      "Permintaan disimpan di IndexedDB sebagai menunggu dan divalidasi ulang server saat online.",
    replyLinkLabel: "Pelajari antrean offline",
    replyLinkHref: "#produk",
    statusPill: "Menunggu konfirmasi server (idempoten)",
  },
];

export const PERVASIVE_PILLARS: TapInPillar[] = [
  { name: "Interoperability", subtitle: "NFC · QR · JSON · Telegram", style: "serif" },
  { name: "Context Awareness", subtitle: "Status & lokasi rak real-time", style: "mono" },
  { name: "Autonomy", subtitle: "Durasi & pengingat otomatis", style: "pill" },
  { name: "Mobility", subtitle: "PWA mobile-first lintas ruang", style: "round" },
  { name: "Zero-Form Input", subtitle: "Tanpa ketik kode buku manual", style: "heavy" },
  { name: "Offline Queue", subtitle: "IndexedDB & validasi server", style: "editorial" },
];

export const WORKFLOW_STEPS: TapInWorkflowStep[] = [
  {
    title: "Pindai NFC atau QR pada buku",
    panel: "scan",
    text: "Tempelkan ponsel Android ber-NFC ke stiker NTAG213 atau gunakan kamera QR Code sebagai alternatif lintas perangkat (iOS dan non-NFC).",
  },
  {
    title: "Kenali konteks eksemplar secara otomatis",
    panel: "context",
    text: "Tanpa formulir manual, TapIn menampilkan judul, kode eksemplar, lokasi rak, dan status terkini—apakah tersedia, dipinjam, atau baca di tempat.",
  },
  {
    title: "Validasi kuota & kunci transaksi server",
    panel: "borrow",
    text: "Saat peminjaman dikonfirmasi, server memeriksa sesi, kelengkapan NIM, dan mengunci transaksi database agar satu buku tidak dipinjam dua orang bersamaan.",
  },
  {
    title: "Antrean offline aman & pengingat tenggat",
    panel: "offline",
    text: "Jika sinyal melemah, permintaan masuk antrean menunggu di IndexedDB untuk diverifikasi ulang saat online. Pengingat tenggat dijadwalkan melalui Telegram.",
  },
];

export const SAMPLE_COPIES: SampleCopyItem[] = [
  {
    code: "BK-2026-001",
    title: "Clean Architecture",
    author: "Robert C. Martin",
    shelfLocation: "Rak A-12",
    status: "AVAILABLE",
  },
  {
    code: "BK-2026-014",
    title: "Designing Data-Intensive Apps",
    author: "Martin Kleppmann",
    shelfLocation: "Rak A-04",
    status: "BORROWED",
  },
  {
    code: "BK-2026-009",
    title: "Pervasive Computing",
    author: "Stefan Poslad",
    shelfLocation: "Ruang Referensi Lt. 1",
    status: "READING_ROOM_ONLY",
  },
];

export const CONTEXT_POLICIES: ContextPolicyItem[] = [
  {
    id: "nim",
    title: "Wajib lengkapi NIM sebelum meminjam",
    description: "Pengguna tamu boleh melihat detail, namun wajib login dan mengisi NIM.",
    defaultOn: true,
  },
  {
    id: "lock",
    title: "Kunci satu pinjaman aktif per eksemplar",
    description: "Indeks unik dan transaksi server menolak permintaan bersamaan.",
    defaultOn: true,
  },
  {
    id: "reading-room",
    title: "Tolak pinjam bawa pulang untuk buku referensi",
    description: "Eksemplar berstatus Baca di Tempat tidak dapat dipinjam keluar.",
    defaultOn: true,
  },
];

export const PROJECT_TARGETS: TargetStatItem[] = [
  {
    note: "Target rancangan proposal",
    strikeNote: true,
    value: "< 10d",
    label: "Target durasi transaksi pinjam–kembali mandiri di rak",
    detail: "Dibandingkan antrean manual di meja sirkulasi.",
  },
  {
    note: "Target baca NFC & QR",
    value: "< 2d",
    label: "Target waktu pengenalan kode eksemplar dari stiker NTAG213 / QR",
    detail: "Akan diuji pada perangkat Android NFC dan pembanding kamera.",
  },
  {
    note: "Interoperabilitas lintas OS",
    value: "2",
    label: "Metode pindai identik: Web NFC API & kamera QR Code",
    detail: "Satu kode eksemplar yang sama untuk Android maupun iOS.",
  },
  {
    note: "Status pengembangan aktual",
    value: "Tahap 1",
    label: "Autentikasi Supabase & profil NIM aktif; fitur sirkulasi sedang dibangun",
    detail: "Katalog, scanner, transaksi, dan offline queue dalam pengerjaan.",
  },
];

export const FOOTER_COLUMNS = [
  {
    title: "Jelajahi",
    links: [
      { label: "Tentang TapIn", href: "#tentang", external: false },
      { label: "Pratinjau Alur", href: "#produk", external: false },
      { label: "Karakteristik", href: "#karakteristik", external: false },
      { label: "Bantuan", href: "#bantuan", external: false },
      { label: "Mulai Akses", href: "#mulai", external: false },
    ],
  },
  {
    title: "Akun & Aplikasi",
    links: [
      { label: "Masuk atau Daftar", href: "/login", external: false },
      { label: "Dashboard", href: "/dashboard", external: false },
      { label: "Profil Mahasiswa", href: "/profile", external: false },
      { label: "Kebijakan Privasi", href: "/privacy", external: false },
      { label: "Syarat Penggunaan", href: "/terms", external: false },
    ],
  },
  {
    title: "Sistem & Sumber",
    links: [
      { label: "Arsitektur NFC & QR", href: "#produk", external: false },
      { label: "Antrean Offline", href: "#produk", external: false },
      {
        label: "Repository GitHub",
        href: "https://github.com/Rendom-user/Tubes_Komput",
        external: true,
      },
    ],
  },
] as const;
