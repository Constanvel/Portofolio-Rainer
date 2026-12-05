/**
 * SATU-SATUNYA FILE KONTEN.
 * Sumber: portofolio lama (portofolio-rainer.vercel.app, js/data.js & index.html), demo publik,
 * dan riwayat git repo publik. Nilai kosong ('') sengaja dibiarkan: tautan kosong/tidak valid
 * tidak ditampilkan, proyek tanpa `image` mendapat sampul tipografis khusus proyek.
 */

export const identity = {
  name: 'Rainer',
  fullName: 'Constantine Rainer Simanjuntak',
  role: 'Web Developer',
  studio: 'Flexbox Studio',
  /** Satu kalimat perkenalan di Profil. */
  intro: 'Saya fokus pada detail antarmuka: tata letak yang presisi, interaksi yang halus, dan halaman yang tetap cepat di layar apa pun.',
  quote: 'Jangan lelah untuk memperbaiki diri',
  /** Bio di Tentang — dari portofolio lama. */
  about:
    'Siswa PPLG di SMK Telkom Purwokerto dan bagian dari tim Flexbox. Saya membangun untuk web dengan React, Tailwind, dan Node, serta perkakas AI di atas model bahasa. Finalis lomba UI/UX Design Sevent 9.0, Telkom University Purwokerto.',
};

export interface Shot {
  src: string;
  alt: string;
}

/** Kontrol yang disorot di atas screenshot desktop studi kasus (posisi dalam % gambar). */
export interface Marker {
  x: number;
  y: number;
  label: string;
}

export interface CaseStudy {
  heading: string;
  desktop: Shot;
  mobile: Shot;
  markers: Marker[];
  need: string;
  /** Bagian yang dikerjakan Rainer, terverifikasi dari sumber. */
  mine: string[];
  /** Hasil tim / bagian yang bukan pekerjaan pribadi. */
  team: string;
  layout: { screen: string; text: string }[];
  source: { label: string; href: string };
}

export interface Project {
  title: string;
  /** Label ringkas untuk pintasan. Kosong = memakai title. */
  shortTitle?: string;
  /** Screenshot di /public. Kosong = sampul tipografis. */
  image: string;
  /** Screenshot ponsel opsional untuk panel detail. */
  mobileImage?: string;
  /** Crop screenshot (CSS object-position). */
  focus?: string;
  alt?: string;
  /** Satu kalimat: apa produknya. */
  summary: string;
  /** Kontribusi Rainer yang terverifikasi. Kosong = tidak ditampilkan. */
  contribution: string;
  /** Susunan tim menurut sumber. */
  team?: string;
  demoUrl: string;
  repoUrl: string;
  caseStudy?: CaseStudy;
}

export const projects: Project[] = [
  {
    title: 'Website SMK Telkom Purwokerto',
    shortTitle: 'SMK Telkom Purwokerto',
    image: '/works/smk-school-tour.webp',
    alt: 'School Tour SMK Telkom Purwokerto: peta kampus isometrik dengan label gedung, tombol arah, dan slider geser.',
    summary: 'Situs resmi sekolah: SPMB, jurusan, bursa kerja, fasilitas, dan asisten AI.',
    contribution: 'Membangun School Tour, peta kampus interaktif di halaman Fasilitas, dari desain Figma tim.',
    team: 'Tim Flexbox, 4 kontributor; Rainer menulis 820 dari 1.043 commit.',
    demoUrl: 'https://smk-telkom-purwokerto.vercel.app/fasilitas',
    repoUrl: 'https://github.com/flexbox-studiocode/smk-telkom-purwokerto',
    caseStudy: {
      heading: 'School Tour: menjelajah kampus tanpa datang langsung',
      desktop: {
        src: '/works/smk-school-tour.webp',
        alt: 'School Tour di desktop: label nama gedung di atas pin, slider lebar dengan tombol arah di kedua ujung.',
      },
      mobile: {
        src: '/works/smk-school-tour-mobile.webp',
        alt: 'School Tour di ponsel: hanya pin tanpa label, slider dengan jempol besar.',
      },
      markers: [
        { x: 59.4, y: 42.6, label: 'Hotspot gedung: pilih untuk membuka info fasilitas' },
        { x: 16.5, y: 85.6, label: 'Tombol arah: geser peta tanpa menyeret' },
        { x: 28.6, y: 85.6, label: 'Slider: posisi peta, bisa diseret atau dipakai dengan keyboard' },
      ],
      need: 'Calon siswa dan orang tua perlu mengenali letak gedung dan fasilitas sekolah sebelum berkunjung.',
      mine: [
        'Panning peta dengan Pointer Events; gesture vertikal tetap menggulir halaman.',
        'Navigasi tanpa seret: tombol arah, slider, ArrowLeft/ArrowRight/Home/End, dan fokus hotspot.',
        'Hotspot yang membuka profil fasilitas, target sentuh minimal 44 × 44 px, petunjuk geser satu kali.',
        'Dokumentasi keputusan dan skrip uji browser untuk peta.',
      ],
      team: 'Desain visual School Tour berasal dari Figma tim; konten fasilitas, navigasi, dan bagian situs lainnya dikerjakan bersama tim Flexbox.',
      layout: [
        { screen: 'Desktop', text: 'Nama gedung tampil sebagai label di atas pin, dan slider melebar sepanjang peta dengan tombol arah di kedua ujung.' },
        { screen: 'Ponsel', text: 'Label disembunyikan agar peta tidak penuh; pin tetap bisa dipilih, dan jempol slider dibuat besar untuk ibu jari.' },
      ],
      source: { label: 'Catatan implementasi di repo', href: 'https://github.com/flexbox-studiocode/smk-telkom-purwokerto/blob/main/frontend/docs/campus-explorer.md' },
    },
  },
  {
    title: 'HyTrack',
    image: '/works/hytrack-antrean.webp',
    mobileImage: '/works/hytrack-antrean-mobile.webp',
    alt: 'Tiket kunjungan HyTrack (mode prototipe, data contoh): nomor antrean B-014, poliklinik, dokter, dan batas berangkat serta check-in.',
    summary: 'Aplikasi antrean rawat jalan: pasien memilih poliklinik dan dokter, lalu memantau tiket sampai check-in.',
    contribution: 'Kontributor utama repo HyTrack (Laravel, Inertia, React): 117 dari 138 commit.',
    team: 'Dikerjakan berdua.',
    demoUrl: 'https://hytrack-laravel.vercel.app',
    repoUrl: 'https://github.com/Constanvel/backoffice--Hytrack',
  },
  {
    title: 'SAGARA Rumah Sunat Modern',
    shortTitle: 'SAGARA',
    image: '/works/sagara.webp',
    mobileImage: '/works/sagara-mobile.webp',
    alt: 'Beranda SAGARA: judul “Langkah berani si jagoan, dimulai di sini.”, tombol Daftar Khitan dan Lihat Paket, serta galeri foto.',
    summary: 'Website layanan khitan di Banteran, Sumbang, yang menenangkan keluarga dan mengarahkan mereka berkonsultasi lewat WhatsApp.',
    contribution: 'Membangun website ini hampir seorang diri: 67 dari 69 commit di repo Sagara.',
    team: 'Proyek klien tim Flexbox.',
    demoUrl: 'https://sagara-vert.vercel.app/',
    repoUrl: 'https://github.com/Constanvel/Sagara',
  },
];

export interface Experiment {
  title: string;
  image: string;
  alt: string;
  summary: string;
  points: string[];
  meta: string;
  href: string;
}

/** Proyek pribadi dari portofolio lama (js/data.js). */
export const experiments: Experiment[] = [
  {
    title: 'Lensa',
    image: '/experiments/lensa.webp',
    alt: 'Lensa: state error yang ditulis — “Something failed on our end”, dengan navigasi Read, Write, Account.',
    summary: 'Tempat membaca dan menulis tentang karakter dan karya — esai, dibaca lewat enam lensa.',
    points: ['Pencarian karakter, karya, dan esai sekaligus', 'State kosong dan error yang ditulis, sampai halaman daftar state komponen'],
    meta: 'Agu 2026 · sendiri',
    href: 'https://github.com/Constanvel/Lensa',
  },
  {
    title: 'Artvault',
    image: '/experiments/artvault.webp',
    alt: 'Artvault: halaman Discovery dengan karya pilihan, kategori, dan karya terbaru.',
    summary: 'Komunitas seni: unggahan, penemuan, peringkat, komisi, dan lomba.',
    points: ['Kategori lukisan, ilustrasi, fotografi, seni digital', 'Favorit, koleksi, dan notifikasi'],
    meta: 'Agu 2026 · sendiri',
    href: '',
  },
  {
    title: 'AI Text Summarizer',
    image: '/experiments/ai-text-summarizer.webp',
    alt: 'AI Text Summarizer: kolom teks asli, pilihan panjang ringkasan Singkat, Sedang, Panjang, dan tombol Ringkas.',
    summary: 'Teks panjang masuk, ringkasan pendek keluar, dalam tiga panjang. Jalan di atas Groq.',
    points: ['Hitungan kata langsung saat mengetik', 'Ctrl+Enter untuk meringkas'],
    meta: 'Agu 2026 · sendiri',
    href: 'https://github.com/Constanvel/AI-Text-Summarizer',
  },
];

export interface Learning {
  date: string;
  title: string;
  org: string;
  /** Satu hal konkret yang dipelajari atau diterapkan. */
  concrete: string;
  cert?: { href: string; label: string };
}

/** Pengalaman terverifikasi dari bagian experience portofolio lama. */
export const learning: Learning[] = [
  {
    date: '2026',
    title: 'Klub AI sekolah',
    org: 'SMK Telkom Purwokerto',
    concrete: 'Membawa proyek model bahasa dari purwarupa sampai demo.',
  },
  {
    date: 'Feb 2026',
    title: 'Seminar Nasional UI/UX Design',
    org: 'HIMASI Universitas Widyatama · WISE InnoVera 2026',
    concrete: 'Tema “Smart Design for the New Era”; pada ajang yang sama Rainer ikut Lomba Desain UI/UX Nasional.',
    cert: { href: '/certs/seminar-nasional-uiux.webp', label: 'Sertifikat seminar' },
  },
  {
    date: 'Agu 2026',
    title: 'AI Ignition Training',
    org: 'KUMPUL.ID · AI Opportunity Fund bersama Google.org dan AVPN',
    concrete: '30 JP dalam sembilan modul, termasuk prompt engineering, large language models, dan AI yang bertanggung jawab.',
    cert: { href: '/certs/ai-ignition-training.webp', label: 'Sertifikat pelatihan' },
  },
];

export interface Contact {
  label: string;
  value: string;
  href: string;
}

/** Kanal publik yang tercantum di portofolio lama. */
export const contacts: Contact[] = [
  { label: 'Email', value: 'rainersimanjuntak59@gmail.com', href: 'mailto:rainersimanjuntak59@gmail.com' },
  { label: 'GitHub', value: 'github.com/Constanvel', href: 'https://github.com/Constanvel' },
];

/** Hanya http(s), mailto, dan tel dengan tujuan yang benar-benar terisi. */
export function isValidLink(href: string): boolean {
  try {
    const url = new URL(href);
    if (url.protocol === 'http:' || url.protocol === 'https:') return url.hostname.includes('.');
    if (url.protocol === 'mailto:') return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(url.pathname);
    if (url.protocol === 'tel:') return /\d{6,}/.test(url.pathname.replace(/\D/g, ''));
    return false;
  } catch {
    return false;
  }
}
