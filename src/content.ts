/**
 * SATU-SATUNYA FILE KONTEN.
 * Sumber: portofolio lama (portofolio-rainer.vercel.app, js/data.js, js/i18n.js & sertifikat),
 * demo publik, dan riwayat git repo publik (diperiksa 5 Des 2026). Nilai kosong ('') sengaja dibiarkan: tautan kosong/tidak valid
 * tidak ditampilkan, proyek tanpa `image` mendapat sampul tipografis khusus proyek.
 */

export const identity = {
  name: 'Rainer',
  fullName: 'Constantine Rainer Simanjuntak',
  role: 'Frontend & UI/UX Developer',
  focus: 'Aplikasi Web Interaktif & Alat Berbasis AI',
  /** Perkenalan di Profil, maksimal dua kalimat. */
  intro:
    'Siswa PPLG di SMK Telkom Purwokerto yang merancang dan membangun aplikasi web interaktif serta alat berbasis AI—dari tata letak hingga alur yang rapi dan mudah dipakai.',
  quote: 'Jangan lelah untuk memperbaiki diri',
  /** Bio di Tentang. */
  about:
    'Saya membuat beragam produk web—mulai dari platform esai, komunitas seni, situs sekolah, hingga alat peringkas teks.',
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
  /** Bagian yang saya kerjakan, terverifikasi dari sumber. */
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
  /** Label ringkas untuk indeks proyek di tab Karya. */
  indexLabel?: string;
  /** Screenshot di /public. Kosong = sampul tipografis. */
  image: string;
  /** Screenshot ponsel opsional untuk panel detail. */
  mobileImage?: string;
  /** Crop screenshot (CSS object-position). */
  focus?: string;
  /** Crop pembesaran untuk thumbnail arsip agar fungsi produk terlihat jelas. */
  crop?: { scale: number; origin: string };
  /** Bingkai khusus untuk screenshot portrait ponsel di arsip. */
  frame?: 'phone';
  /** Metrik kontribusi singkat untuk kartu unggulan. */
  metric?: string;
  /** Label teknologi ringkas untuk kartu proyek. */
  tags?: string[];
  alt?: string;
  /** Satu kalimat: apa produknya. */
  summary: string;
  /** Tujuan proyek, bila belum cukup dijelaskan summary. */
  purpose?: string;
  /** Rentang commit pertama sampai terakhir, atau tanggal dari portofolio lama. */
  period: string;
  /** Fitur yang terlihat di produk. */
  points?: string[];
  /** Screenshot tambahan untuk panel detail. */
  extra?: Shot & { caption: string };
  /** Kontribusi saya yang terverifikasi. Kosong = tidak ditampilkan. */
  contribution: string;
  /** Susunan tim menurut sumber. */
  team: string;
  demoUrl: string;
  repoUrl: string;
  caseStudy?: CaseStudy;
}

export const projects: Project[] = [
  {
    title: 'Website SMK Telkom Purwokerto',
    shortTitle: 'SMK Telkom Purwokerto',
    indexLabel: 'SMK Telkom',
    image: '/works/smk-school-tour.webp',
    alt: 'School Tour SMK Telkom Purwokerto: peta kampus isometrik dengan label gedung, tombol arah, dan slider geser.',
    summary: 'Jelajahi info SPMB, jurusan, bursa kerja, fasilitas sekolah, dan dua asisten AI dalam satu situs resmi.',
    period: 'Jul–Des 2026',
    points: [
      'SPMB (sebelumnya PPDB) dan informasi jurusan',
      'BKK: lowongan, magang, dan karier',
      'Berita dan pengumuman, dengan login admin di belakangnya',
      'STELA menjawab pertanyaan soal sekolah; NextTel membantu memilih jurusan',
    ],
    extra: {
      src: '/works/smk-beranda.webp',
      alt: 'Beranda SMK Telkom Purwokerto: judul “Bangun Masa Depanmu Bersama Teknologi” dan pintasan PPDB, Jurusan, BKK, STELA AI, NextTel AI.',
      caption: 'Beranda, versi saat pendaftaran masih bernama PPDB',
    },
    contribution:
      'Sebagai frontend developer, saya menulis hampir seluruh kode frontend website SMK Telkom Purwokerto, termasuk fitur School Tour dan peta kampus interaktif.',
    metric: '820 / 1.043 commit',
    tags: ['React', 'Vite', 'Pointer Events', 'LLM'],
    team: 'Dikerjakan bersama tim Flexbox (4 kontributor); saya menulis 820 dari 1.043 commit.',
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
        { x: 59.4, y: 47.6, label: 'Hotspot gedung: pilih untuk membuka info fasilitas' },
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
    indexLabel: 'HyTrack',
    image: '/works/hytrack-antrean.webp',
    mobileImage: '/works/hytrack-antrean-mobile.webp',
    alt: 'Tiket kunjungan HyTrack (mode prototipe, data contoh): nomor antrean B-014, poliklinik, dokter, dan batas berangkat serta check-in.',
    summary: 'Pilih poliklinik dan dokter, lalu pantau tiket antrean rawat jalan Anda hingga check-in.',
    period: 'Nov–Des 2026',
    contribution: 'Saya menjadi kontributor utama repo HyTrack (Laravel, Inertia, React) dengan 117 dari 138 commit.',
    metric: '117 / 138 commit',
    tags: ['Laravel', 'Inertia', 'React', 'TypeScript'],
    team: 'Dikerjakan berdua.',
    demoUrl: 'https://hytrack-laravel.vercel.app',
    repoUrl: 'https://github.com/Constanvel/backoffice--Hytrack',
  },
  {
    title: 'SAGARA Rumah Sunat Modern',
    shortTitle: 'SAGARA',
    indexLabel: 'SAGARA',
    image: '/works/sagara.webp',
    mobileImage: '/works/sagara-mobile.webp',
    alt: 'Beranda SAGARA: judul “Langkah berani si jagoan, dimulai di sini.”, tombol Daftar Khitan dan Lihat Paket, serta galeri foto.',
    summary: 'Pelajari layanan khitan modern di Banteran, Sumbang, dan langsung konsultasi lewat WhatsApp.',
    period: 'Okt–Nov 2026',
    contribution: 'Saya membuat website ini hampir seorang diri, menulis 67 dari 69 commit di repo Sagara.',
    metric: '67 / 69 commit',
    tags: ['Next.js', 'TypeScript', 'Tailwind'],
    team: 'Proyek klien tim Flexbox.',
    demoUrl: 'https://sagara-vert.vercel.app/',
    repoUrl: 'https://github.com/Constanvel/Sagara',
  },
];

/** Arsip karya di bawah carousel, dari portofolio lama (js/data.js). */
export const archive: Project[] = [
  {
    title: 'Lensa',
    image: '/experiments/lensa.webp',
    crop: { scale: 1.56, origin: '50% 18%' },
    tags: ['Next.js', 'Tailwind', 'Supabase'],
    alt: 'Lensa: state error yang ditulis — “Something failed on our end”, dengan navigasi Read, Write, Account.',
    summary: 'Baca dan tulis esai tentang karakter dan karya dari enam sudut pandang.',
    purpose: 'Setiap esai diarsipkan pada karakter dan karya yang dibahasnya, jadi tulisan punya tempat tinggal dan jalan untuk ditemukan.',
    period: 'Agu–Okt 2026',
    team: 'Dikerjakan sendiri',
    contribution: 'Saya mengerjakan proyek ini sendiri, dengan Next.js, Tailwind, dan Supabase.',
    points: [
      'Pencarian karakter, karya, dan esai sekaligus',
      'Feed, dan enam lensa untuk membaca satu karya',
      'Akun, simpanan, dan pengaturan',
      'State kosong dan error yang ditulis, sampai halaman daftar state komponen',
    ],
    demoUrl: '',
    repoUrl: 'https://github.com/Constanvel/Lensa',
  },
  {
    title: 'Artvault',
    image: '/experiments/artvault.webp',
    crop: { scale: 1.52, origin: '51% 42%' },
    tags: ['UI/UX', 'Komunitas'],
    alt: 'Artvault: halaman Discovery dengan karya pilihan, kategori, dan karya terbaru.',
    summary: 'Unggah karya seni, buka komisi, ikuti lomba, atau temukan karya perupa lain di komunitas ini.',
    purpose: 'Tempat perupa menerbitkan karya dan ditemukan: karya masuk ke feed, diberi peringkat, lalu bisa dikomisikan atau diikutkan lomba.',
    period: 'Agu 2026',
    team: 'Dikerjakan sendiri',
    contribution: 'Saya mengerjakan proyek ini sendiri.',
    points: [
      'Unggah, penemuan, peringkat, dan lomba',
      'Komisi karya',
      'Kategori lukisan, ilustrasi, fotografi, dan seni digital',
      'Favorit, koleksi, dan notifikasi',
    ],
    demoUrl: '',
    repoUrl: '',
  },
  {
    title: 'Uang Jajan Tracker',
    image: '/experiments/uang-jajan-tracker.webp',
    frame: 'phone',
    crop: { scale: 1.5, origin: '50% 45%' },
    tags: ['Mobile UI', 'Tim'],
    alt: 'Uang Jajan Tracker di ponsel: lembar Tambah Transaksi dengan pilihan pengeluaran atau pemasukan, nominal, kategori, dan keterangan.',
    summary: 'Catat uang masuk dan keluar per kategori langsung dari ponsel Anda.',
    purpose: 'Menambah transaksi cukup lewat satu lembar: masuk atau keluar, nominal, kategori, dan catatan bila perlu.',
    period: 'Mei–Jun 2026',
    team: 'Tim berempat',
    contribution: 'Saya salah satu dari empat anggota; commit saya membenahi ikon layar masuk, kode layar beranda, profil, dan statistik, serta README.',
    points: [
      'Uang masuk dan keluar dalam satu sakelar',
      'Kategori makan, transport, hiburan, dan lainnya',
      'Catatan opsional, tanggal terisi otomatis',
    ],
    demoUrl: '',
    repoUrl: 'https://github.com/Constanvel/UangJajanTracker',
  },
  {
    title: 'AI Text Summarizer',
    image: '/experiments/ai-text-summarizer.webp',
    crop: { scale: 1.62, origin: '70% 44%' },
    tags: ['Groq API', 'LLM'],
    alt: 'AI Text Summarizer: kolom teks asli, pilihan panjang ringkasan Singkat, Sedang, Panjang, dan tombol Ringkas.',
    summary: 'Tempel teks panjang untuk mendapatkan ringkasan singkat, sedang, atau panjang dalam hitungan detik.',
    purpose: 'Membantu mendapatkan versi pendek dari teks panjang cukup dengan menempelkannya.',
    period: 'Agu 2026',
    team: 'Dikerjakan sendiri',
    contribution: 'Saya mengerjakan proyek ini sendiri; ringkasannya berjalan di atas Groq.',
    points: ['Ringkasan singkat, sedang, atau panjang', 'Hitungan kata langsung saat mengetik', 'Ctrl+Enter untuk meringkas'],
    demoUrl: '',
    repoUrl: 'https://github.com/Constanvel/AI-Text-Summarizer',
  },
];

/** Bagian URL studi kasus: #karya/<slug>. */
export const slug = (p: Project) =>
  (p.shortTitle || p.title)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

import type { TechIconId } from './components/TechIcon';

export interface SkillItem {
  id: TechIconId;
  label: string;
}

export interface Skill {
  area: string;
  items: SkillItem[];
  /** Deskripsi tambahan di bawah daftar teknologi. */
  tools?: string;
  /** Contoh yang hubungannya terdokumentasi (repo atau sertifikat). Kosong = tidak ditampilkan. */
  example: string;
}

export const skills: Skill[] = [
  {
    area: 'Frontend',
    items: [
      { id: 'react', label: 'React 19' },
      { id: 'nextjs', label: 'Next.js 16' },
      { id: 'vite', label: 'Vite' },
      { id: 'react-router', label: 'React Router' },
      { id: 'tailwind', label: 'Tailwind CSS' },
    ],
    example: 'Situs SMK Telkom (React, Vite, React Router), Lensa dan SAGARA (Next.js, Tailwind)',
  },
  {
    area: 'Bahasa',
    items: [
      { id: 'typescript', label: 'TypeScript' },
      { id: 'javascript', label: 'JavaScript' },
      { id: 'html', label: 'HTML' },
      { id: 'css', label: 'CSS' },
      { id: 'sql', label: 'SQL' },
    ],
    example: 'TypeScript di HyTrack, Lensa, dan SAGARA',
  },
  {
    area: 'Backend',
    items: [
      { id: 'supabase', label: 'Supabase' },
      { id: 'postgresql', label: 'PostgreSQL' },
    ],
    tools: 'Migrasi skema, autentikasi, penyimpanan, Edge Functions; Laravel',
    example: 'Supabase di situs SMK Telkom dan Lensa; Laravel di HyTrack',
  },
  {
    area: 'AI',
    items: [{ id: 'llm-apis', label: 'LLM APIs' }],
    tools: 'API model bahasa, cadangan penyedia, dan pembatas biaya sebagai edge function',
    example: 'Asisten STELA di situs SMK Telkom; AI Text Summarizer (Groq)',
  },
  {
    area: 'Desain',
    items: [{ id: 'figma', label: 'Figma' }],
    tools: 'UI/UX, design system, state komponen, motion, penyuntingan video',
    example: 'School Tour dibangun dari Figma tim; finalis UI/UX Sevent 9.0',
  },
  {
    area: 'Perkakas',
    items: [
      { id: 'git', label: 'Git' },
      { id: 'nodejs', label: 'Node.js' },
      { id: 'vite', label: 'Vite' },
      { id: 'eslint', label: 'ESLint' },
    ],
    example: 'Plugin dev-server Vite untuk STELA di situs SMK Telkom',
  },
];

export interface Learning {
  date: string;
  title: string;
  org: string;
  /** Satu hal konkret yang dipelajari, diterapkan, atau dicapai. */
  concrete: string;
  cert?: { href: string; label: string };
}

/** Pengalaman dari bagian experience portofolio lama. */
export const learning: Learning[] = [
  {
    date: '2026',
    title: 'Klub AI sekolah',
    org: 'SMK Telkom Purwokerto',
    concrete: 'Saya mendalami model bahasa, dari purwarupa sampai demo.',
  },
  {
    date: 'Feb 2026',
    title: 'Seminar Nasional UI/UX Design',
    org: 'HIMASI Universitas Widyatama · WISE InnoVera 2026',
    concrete: 'Saya mengikuti seminar bertema “Smart Design for the New Era”.',
    cert: { href: '/certs/seminar-nasional-uiux.webp', label: 'Sertifikat seminar' },
  },
  {
    date: 'Agu 2026',
    title: 'AI Ignition Training',
    org: 'KUMPUL.ID · AI Opportunity Fund bersama Google.org dan AVPN',
    concrete: '30 JP dalam sembilan modul, termasuk prompt engineering, large language models, dan AI yang bertanggung jawab.',
    cert: { href: '/certs/ai-ignition-training.webp', label: 'Sertifikat pelatihan' },
  },
  {
    date: 'Berjalan',
    title: 'Proyek pribadi',
    org: 'React, Tailwind, dan Node',
    concrete: 'Saya mengerjakannya dari awal sampai rilis.',
  },
];

/** Pencapaian dari portofolio lama; peran dan tanggal dicocokkan dengan isi sertifikat. */
export const achievements: Learning[] = [
  {
    date: '2025',
    title: 'Finalis lomba UI/UX Design, Sevent 9.0',
    org: 'Telkom University Purwokerto',
    concrete: 'Lomba berlangsung 15 Oktober–11 Desember 2025.',
    cert: { href: '/certs/sevent-9-uiux-finalis.pdf', label: 'Sertifikat finalis' },
  },
  {
    date: 'Jan–Mar 2026',
    title: 'TOEIC Excellence Program',
    org: 'English Discoveries · Edusoft, anak perusahaan ETS',
    concrete: 'Saya menyelesaikan program English Discoveries.',
    cert: { href: '/certs/toeic-excellence-program.pdf', label: 'Sertifikat TOEIC' },
  },
  {
    date: 'Feb 2026',
    title: 'National UI/UX Design Competition, WISE InnoVera',
    org: 'Universitas Widyatama',
    concrete: 'Saya ikut sebagai peserta lomba tingkat nasional.',
    cert: { href: '/certs/wise-innovera-uiux.webp', label: 'Sertifikat peserta' },
  },
  {
    date: 'Mar 2026',
    title: 'AI Ready ASEAN',
    org: 'ASEAN Foundation, dengan dukungan Google.org',
    concrete: 'Saya menuntaskan seluruh modul AI (12 jam).',
    cert: { href: '/certs/ai-ready-asean.pdf', label: 'Sertifikat AI Ready ASEAN' },
  },
  {
    date: 'Jun 2026',
    title: 'English Fun (E-Fun), TED-like Presentation',
    org: 'Cabang Dinas Pendidikan Wilayah X, Jawa Tengah',
    concrete: 'Saya ikut sebagai peserta presentasi ala TED.',
    cert: { href: '/certs/efun-ted-like-presentation.pdf', label: 'Sertifikat E-Fun' },
  },
  {
    date: 'Agu 2026',
    title: 'AI Google untuk Pendidik Sekolah Dasar dan Menengah',
    org: 'Google',
    concrete: 'Saya menyelesaikan kursus ini dengan skor 100.',
    cert: { href: '/certs/google-ai-educators.webp', label: 'Kredensial Google' },
  },
];

/** Layanan dari portofolio lama, pengantar di tab Kontak. */
export const services: { name: string; text: string }[] = [
  { name: 'Web', text: 'React, Next.js, dan Tailwind di atas Supabase, dari repo kosong sampai tayang.' },
  { name: 'UI/UX', text: 'Tata letak, tipografi, dan alur, dari Figma sampai kode.' },
  { name: 'Platform', text: 'Akun, unggahan, feed, dan halaman di antaranya.' },
  { name: 'Integrasi AI', text: 'Asisten dan peringkas di atas API model bahasa.' },
  { name: 'Video', text: 'Edit video pendek dan motion untuk web.' },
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
  { label: 'Instagram', value: '@constanvel', href: 'https://instagram.com/constanvel' },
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
