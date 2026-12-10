/**
 * SATU-SATUNYA FILE KONTEN.
 * Sumber: portofolio lama (portofolio-rainer.vercel.app, js/data.js, js/i18n.js & sertifikat),
 * demo publik, serta kode dan dokumentasi repo publik (diperiksa 6 Des 2026). Nilai kosong ('') sengaja dibiarkan:
 * tautan kosong/tidak valid tidak ditampilkan, proyek tanpa `image` mendapat sampul tipografis khusus proyek.
 */

export const identity = {
  name: 'Rainer',
  fullName: 'Constantine Rainer Simanjuntak',
  handle: 'Constanvel',
  school: 'SMK Telkom Purwokerto',
  role: 'Frontend developer · Siswa PPLG',
  focus: 'Frontend developer · Siswa PPLG',
  /** Perkenalan orang pertama di Profil dengan School Tour sebagai fokus utama. */
  intro:
    'Saya mengerjakan frontend situs SMK Telkom Purwokerto bersama tim Flexbox. Salah satu bagian utama yang saya bangun adalah School Tour, peta kampus interaktif untuk membantu calon siswa mengenal lokasi gedung sebelum berkunjung.',
  quote: 'Jangan lelah untuk memperbaiki diri',
  /** Pengalaman nyata dari dokumentasi School Tour yang mendampingi kutipan di Tentang. */
  about:
    'Saat membangun School Tour untuk situs SMK Telkom Purwokerto, saya awalnya hanya fokus membuat peta bisa digeser. Setelah mengujinya di berbagai lebar layar, saya merapikannya lagi agar label tidak menumpuk di ponsel, tombol arah dan keyboard bekerja tanpa menyeret, dan target sentuh tetap minimal 44 px. Cara kerja menguji ulang dan menyederhanakan alur itu yang saya bawa ke HyTrack dan SAGARA.',
};

export interface Shot {
  src: string;
  alt: string;
}

/** Detail teknis mendalam yang ditampilkan secara progressive disclosure. */
export interface TechnicalDetail {
  notes: string[];
  teamContext?: string;
  source?: { label: string; href: string };
}

export interface Project {
  title: string;
  /** Label ringkas untuk pintasan. Kosong = memakai title. */
  shortTitle?: string;
  /** Label ringkas untuk indeks proyek. */
  indexLabel?: string;
  /** Peran atau fokus kontribusi pada kartu ringkas. */
  roleTag?: string;
  /** Peran utama untuk metadata studi kasus editorial. */
  role: string;
  /** Caption pendek pada pratinjau hero. */
  heroCaption?: string;
  /** Screenshot desktop/utama di /public. */
  image: string;
  /** Screenshot ponsel opsional untuk showcase proporsional. */
  mobileImage?: string;
  /** Crop screenshot (CSS object-position). */
  focus?: string;
  /** Crop pembesaran untuk thumbnail. */
  crop?: { scale: number; origin: string };
  /** Penanda khusus untuk proyek mobile portrait (tanpa desktop). */
  frame?: 'phone';
  /** Teknologi utama untuk metadata. */
  tags?: string[];
  alt?: string;
  /** Ringkasan singkat satu kalimat untuk kartu dan SEO. */
  summary: string;
  /** Deskripsi singkat 1–2 kalimat tentang fungsi dan manfaat produk. */
  overview: string;
  /** Rentang pengerjaan proyek. */
  period: string;
  /** Masalah nyata pengguna (1–2 kalimat). */
  problem: string;
  /** Bagaimana produk ini menyelesaikannya (1–2 kalimat). */
  solution: string;
  /** Screenshot tambahan opsional dengan caption singkat. */
  extra?: Shot & { caption: string };
  /** Ringkasan kontribusi untuk metadata/SEO. */
  contribution: string;
  /** Penjelasan kontribusi nyata dalam 1–2 kalimat bahasa sehari-hari. */
  contributionSummary: string;
  /** Poin ringkas kontribusi bila relevan. */
  contributionPoints?: string[];
  /** Ringkasan susunan tim (faktual). */
  team: string;
  demoUrl: string;
  repoUrl: string;
  /** Judul halaman detail khusus SEO (maksimal ~65 karakter). */
  seoTitle?: string;
  /** Deskripsi meta khusus halaman detail (~140-160 karakter). */
  seoDescription?: string;
  /** Dimensi gambar utama (px) untuk atribut width/height dan Open Graph. */
  imageSize?: { width: number; height: number };
  /** Dimensi gambar ponsel (px) untuk atribut width/height. */
  mobileImageSize?: { width: number; height: number };
  /** Dimensi gambar tambahan (px) untuk atribut width/height. */
  extraSize?: { width: number; height: number };
  technical?: TechnicalDetail;
}

export const projects: Project[] = [
  {
    title: 'Website SMK Telkom Purwokerto',
    shortTitle: 'SMK Telkom Purwokerto',
    indexLabel: 'SMK Telkom',
    roleTag: 'Frontend · School Tour interaktif',
    role: 'Frontend Developer (Tim Flexbox)',
    heroCaption:
      'School Tour SMK Telkom Purwokerto: peta kampus interaktif dengan label gedung dan kontrol geser.',
    image: '/works/smk-school-tour.webp',
    imageSize: { width: 1440, height: 900 },
    mobileImage: '/works/smk-school-tour-mobile.webp',
    mobileImageSize: { width: 560, height: 1212 },
    alt: 'School Tour SMK Telkom Purwokerto: peta kampus interaktif dengan label gedung, pin lokasi, dan kontrol geser.',
    seoTitle: 'Website SMK Telkom Purwokerto — Studi Kasus Rainer Simanjuntak',
    seoDescription:
      'Studi kasus frontend Website SMK Telkom Purwokerto oleh Constantine Rainer Simanjuntak bersama tim Flexbox, meliputi peta kampus School Tour interaktif.',
    summary:
      'Situs resmi sekolah dengan informasi pendaftaran, jurusan, bursa kerja, asisten AI, dan peta kampus interaktif School Tour.',
    overview:
      'Situs resmi SMK Telkom Purwokerto yang merangkum informasi SPMB, jurusan, bursa kerja, dan fasilitas kampus. Dilengkapi tur peta interaktif School Tour serta dua asisten tanya jawab AI (STELA dan NextTel).',
    period: 'Jul–Des 2026',
    problem:
      'Calon siswa dan orang tua sering kesulitan membayangkan tata letak gedung serta fasilitas sekolah sebelum berkunjung langsung ke kampus.',
    solution:
      'Kami menghadirkan peta kampus interaktif School Tour yang dapat dijelajahi lewat sentuhan, tombol arah, atau slider untuk melihat profil tiap gedung. Pengunjung juga dapat bertanya cepat ke asisten STELA dan NextTel.',
    extra: {
      src: '/works/smk-beranda.webp',
      alt: 'Beranda SMK Telkom Purwokerto dengan pintasan pendaftaran, jurusan, bursa kerja, dan asisten AI.',
      caption: 'Halaman beranda saat periode pendaftaran masih bernama PPDB.',
    },
    extraSize: { width: 960, height: 540 },
    contribution:
      'Saya mengerjakan mayoritas antarmuka frontend situs ini bersama tim Flexbox, termasuk membangun peta interaktif School Tour dari desain Figma tim.',
    contributionSummary:
      'Saya membangun mayoritas antarmuka frontend situs bersama tim Flexbox—dari menerjemahkan desain Figma hingga memastikan peta kampus nyaman diakses di berbagai ukuran layar.',
    contributionPoints: [
      'Membangun fitur peta kampus School Tour yang mulus digeser tanpa mengganggu gulir vertikal halaman.',
      'Merapikan perilaku label gedung di ponsel agar tidak menumpuk dan menjaga tombol tetap mudah diketuk.',
      'Menambahkan kontrol tombol arah, slider, dan navigasi keyboard bagi pengguna tanpa seret layar.',
    ],
    tags: ['React', 'Vite', 'Pointer Events', 'LLM'],
    team: 'Tim Flexbox (4 kontributor); 820 dari 1.043 commit di repo berasal dari kontribusi frontend saya.',
    demoUrl: 'https://smk-telkom-purwokerto.vercel.app/fasilitas',
    repoUrl: 'https://github.com/flexbox-studiocode/smk-telkom-purwokerto',
    technical: {
      notes: [
        'Navigasi geser peta memakai Pointer Events dengan touch-action: pan-y pinch-zoom dan sinkronisasi tombol keyboard ArrowLeft, ArrowRight, Home, serta End.',
        'Memetakan 12 titik pin ke 11 profil fasilitas kampus (dua titik Gedung D berbagi satu profil) dengan target sentuh minimal 44 × 44 px.',
        'Di ponsel, label gedung disembunyikan secara default agar layar tetap lega, disertai petunjuk geser satu kali yang disimpan di localStorage.',
        'Diuji melalui skrip browser lintas lebar layar 320 px hingga 1920 px.',
      ],
      teamContext:
        'Aset peta, pin, dan ikon berasal dari Figma tim Flexbox (4 kontributor); 820 dari 1.043 commit di repositori merupakan kontribusi frontend saya.',
      source: {
        label: 'Catatan implementasi peta (campus-explorer.md)',
        href: 'https://github.com/flexbox-studiocode/smk-telkom-purwokerto/blob/main/frontend/docs/campus-explorer.md',
      },
    },
  },
  {
    title: 'HyTrack',
    indexLabel: 'HyTrack',
    roleTag: 'Frontend · Tiket & check-in',
    role: 'Frontend Developer (Tim berdua)',
    image: '/works/hytrack-antrean.webp',
    imageSize: { width: 1440, height: 900 },
    mobileImage: '/works/hytrack-antrean-mobile.webp',
    mobileImageSize: { width: 560, height: 1212 },
    alt: 'Layar tiket kunjungan HyTrack dengan nomor antrean B-014, jadwal praktik, serta pengingat jam berangkat dan batas check-in.',
    seoTitle: 'HyTrack — Studi Kasus Antrean Rawat Jalan oleh Rainer',
    seoDescription:
      'Studi kasus HyTrack oleh Constantine Rainer Simanjuntak: antarmuka tiket antrean rawat jalan dan QR check-in dengan Laravel, Inertia, React, dan TypeScript.',
    summary:
      'Aplikasi pemantau antrean rawat jalan agar pasien tahu kapan harus berangkat dan siap melakukan check-in sebelum praktik dimulai.',
    overview:
      'Aplikasi antrean rawat jalan untuk memilih poliklinik dan dokter, lalu memantau nomor giliran secara real-time hingga waktu keberangkatan dan check-in di rumah sakit.',
    period: 'Nov–Des 2026',
    problem:
      'Pasien rawat jalan sering bingung menentukan kapan harus berangkat dari rumah sebelum tiket hangus, serta khawatir kode QR gagal dipindai di meja pendaftaran.',
    solution:
      'Tampilan tiket menyoroti dua penanda waktu yang jelas—rekomendasi berangkat dan batas akhir check-in—langsung di bawah nomor antrean. Halaman check-in juga selalu menyediakan nomor kode manual sebagai cadangan QR.',
    contribution:
      'Saya membangun alur antarmuka pasien untuk tiket kunjungan dan layar check-in di Laravel, Inertia, dan React bersama satu rekan tim.',
    contributionSummary:
      'Saya mengembangkan keseluruhan antarmuka sisi pasien bersama satu rekan tim backend—berfokus agar jadwal, peringatan waktu, dan proses check-in mudah dipahami sekilas.',
    contributionPoints: [
      'Menyusun hierarki peringatan waktu berangkat (±25 menit estimasi umum) dan batas akhir check-in di layar tiket.',
      'Membangun layar QR check-in lengkap dengan opsi cadangan nomor check-in manual.',
      'Menghubungkan status koneksi pembaruan tiket secara langsung dengan alur validasi tim backend.',
    ],
    tags: ['Laravel', 'Inertia', 'React', 'TypeScript'],
    team: 'Dikerjakan berdua; saya menulis 117 dari 138 commit di repo backoffice--Hytrack.',
    demoUrl: 'https://hytrack-laravel.vercel.app',
    repoUrl: 'https://github.com/Constanvel/backoffice--Hytrack',
    technical: {
      notes: [
        'Layar pasien dikembangkan pada resources/js/features/patient/visit.tsx dengan pembaruan status real-time.',
        'Validasi halaman check-in (CheckInTicket.php) memakai QR bertanda tangan HMAC dengan fallback kode manual berawalan HT-.',
      ],
      teamContext: 'Dikerjakan berdua bersama satu rekan tim; 117 dari 138 commit berasal dari kontribusi saya.',
      source: {
        label: 'Kode layar tiket kunjungan (visit.tsx)',
        href: 'https://github.com/Constanvel/backoffice--Hytrack/blob/main/resources/js/features/patient/visit.tsx',
      },
    },
  },
  {
    title: 'SAGARA Rumah Sunat Modern',
    shortTitle: 'SAGARA',
    indexLabel: 'SAGARA',
    roleTag: 'Frontend · Layanan ke konsultasi',
    role: 'Frontend Developer (Tim Flexbox)',
    image: '/works/sagara.webp',
    imageSize: { width: 1440, height: 900 },
    mobileImage: '/works/sagara-mobile.webp',
    mobileImageSize: { width: 560, height: 1212 },
    alt: 'Beranda SAGARA Rumah Sunat Modern dengan daftar paket, informasi layanan, dan pintasan pendaftaran.',
    seoTitle: 'SAGARA Rumah Sunat Modern — Studi Kasus Rainer Simanjuntak',
    seoDescription:
      'Proyek web SAGARA Rumah Sunat Modern oleh Constantine Rainer Simanjuntak bersama tim Flexbox menggunakan Next.js, TypeScript, dan Tailwind CSS.',
    summary:
      'Situs klinik khitan modern di Banteran, Sumbang yang mengarahkan keluarga dari pemahaman layanan langsung ke konsultasi WhatsApp.',
    overview:
      'Website resmi klinik khitan modern di Banteran, Sumbang agar orang tua dapat mempelajari pilihan paket secara tenang lalu langsung berkonsultasi atau mendaftar.',
    period: 'Okt–Nov 2026',
    problem:
      'Orang tua sering ragu memilih kategori layanan yang sesuai (anak, bayi, dewasa, kebutuhan khusus, atau khitan gemuk) dan enggan menjelaskan kebutuhan dari awal ke admin.',
    solution:
      'Setiap kartu layanan menyediakan dua jalur langsung: mengetuk konsultasi akan membuka WhatsApp dengan pesan yang sudah terisi konteks layanan, atau langsung membawa pilihan tersebut ke formulir pendaftaran.',
    contribution:
      'Saya membangun antarmuka beranda, katalog layanan, paket, kontak, dan tombol konsultasi mengambang dari Figma tim Flexbox.',
    contributionSummary:
      'Saya mengimplementasikan seluruh antarmuka frontend dari desain Figma tim Flexbox dan memastikan alur konsultasi bekerja konsisten di desktop maupun ponsel.',
    contributionPoints: [
      'Membangun halaman beranda, katalog layanan, detail paket, serta halaman kontak.',
      'Menghadirkan alur konsultasi cepat ke WhatsApp dan praseleksi otomatis pada formulir daftar.',
      'Menyediakan blok bantuan bagi keluarga yang masih ragu serta penanda jujur untuk tarif yang perlu dikonfirmasi admin.',
    ],
    tags: ['Next.js', 'TypeScript', 'Tailwind'],
    team: 'Proyek klien tim Flexbox; saya menulis 67 dari 69 commit di repo Sagara.',
    demoUrl: 'https://sagara-vert.vercel.app/',
    repoUrl: 'https://github.com/Constanvel/Sagara',
    technical: {
      notes: [
        'Kartu di halaman /layanan (ServiceCard.tsx) mengoper parameter query ?layanan=<id> ke formulir pendaftaran.',
        'Status tombol konsultasi mengambang yang ditutup pengunjung disimpan ke localStorage agar tidak mengganggu.',
        'Alur layanan dan kontak diverifikasi lewat skrip uji Playwright lintas ukuran layar.',
      ],
      teamContext: 'Proyek klien tim Flexbox; saya menulis 67 dari 69 commit di repositori Sagara.',
      source: {
        label: 'Dokumentasi QA layanan & kontak (SERVICES-CONTACT-QA.md)',
        href: 'https://github.com/Constanvel/Sagara/blob/main/docs/SERVICES-CONTACT-QA.md',
      },
    },
  },
];

/** Arsip karya eksplorasi & proyek mandiri. */
export const archive: Project[] = [
  {
    title: 'Lensa',
    role: 'Desain & Frontend (Mandiri)',
    image: '/experiments/lensa.webp',
    imageSize: { width: 960, height: 540 },
    crop: { scale: 1.56, origin: '50% 18%' },
    tags: ['Next.js', 'Tailwind', 'Supabase'],
    alt: 'Antarmuka Lensa dengan navigasi Read, Write, Account dan penataan state error.',
    seoTitle: 'Lensa — Proyek Web Esai oleh Constantine Rainer Simanjuntak',
    seoDescription:
      'Lensa adalah aplikasi web baca dan tulis esai karakter serta karya dari enam sudut pandang, dibangun oleh Rainer (Constanvel) dengan Next.js dan Supabase.',
    summary: 'Platform membaca dan menulis esai tentang karakter serta karya dari enam sudut pandang berbeda.',
    overview:
      'Platform menulis dan membaca esai yang mengarsipkan setiap tulisan pada karakter dan karya asalnya agar pembahasan dapat dilihat dari enam sudut pandang.',
    period: 'Agu–Okt 2026',
    problem:
      'Pembahasan karakter atau esai karya fiksi sering tersebar di berbagai tempat tanpa indeks sehingga sulit ditelusuri kembali.',
    solution:
      'Tulisan ditautkan langsung pada karakter dan karya terkait dalam enam kategori lensa, disertai pencarian terpadu serta status kosong dan galat yang jelas.',
    team: 'Dikerjakan sendiri',
    contribution: 'Saya merancang dan membangun keseluruhan aplikasi web ini secara mandiri dengan Next.js, Tailwind, dan Supabase.',
    contributionSummary:
      'Saya mengerjakan desain antarmuka hingga pengembangan frontend dan koneksi basis data secara mandiri.',
    contributionPoints: [
      'Membangun pencarian terpadu untuk karakter, karya, dan esai.',
      'Mengembangkan tampilan feed, enam lensa baca, manajemen akun, serta daftar simpanan.',
      'Merancang halaman daftar state kosong dan error agar tetap informatif saat terjadi kendala.',
    ],
    demoUrl: '',
    repoUrl: 'https://github.com/Constanvel/Lensa',
    technical: {
      notes: [
        'Dibangun menggunakan Next.js, Tailwind CSS, dan Supabase untuk autentikasi serta penyimpanan konten.',
        'Dilengkapi halaman katalog state komponen khusus untuk memverifikasi kondisi kosong dan error.',
      ],
    },
  },
  {
    title: 'Artvault',
    role: 'UI/UX Designer (Mandiri)',
    image: '/experiments/artvault.webp',
    imageSize: { width: 960, height: 540 },
    crop: { scale: 1.52, origin: '51% 42%' },
    tags: ['UI/UX', 'Komunitas'],
    alt: 'Halaman Discovery Artvault yang menampilkan karya pilihan, kategori medium seni, dan kurasi terbaru.',
    seoTitle: 'Artvault — Desain Platform Komunitas Seni oleh Rainer',
    seoDescription:
      'Eksplorasi desain UI/UX Artvault oleh Constantine Rainer Simanjuntak: platform komunitas perupa untuk unggah karya, peringkat, lomba, dan komisi.',
    summary: 'Konsep platform komunitas perupa untuk memamerkan karya, membuka komisi, dan mengikuti lomba.',
    overview:
      'Ruang komunitas digital bagi perupa independen untuk menerbitkan karya, membuka slot komisi, mengikuti kompetisi, dan menemukan inspirasi lintas medium.',
    period: 'Agu 2026',
    problem:
      'Perupa membutuhkan satu ruang terpusat untuk memamerkan portofolio sekaligus membuka peluang komisi dan kompetisi secara praktis.',
    solution:
      'Halaman penemuan menyatukan kurasi karya pilihan, kategori lukisan hingga seni digital, peringkat komunitas, serta alur komisi dan lomba.',
    team: 'Dikerjakan sendiri',
    contribution: 'Saya merancang keseluruhan konsep alur pengguna dan antarmuka Artvault secara mandiri.',
    contributionSummary:
      'Saya merancang arsitektur informasi, tata letak penemuan karya, dan pengalaman komunitas dari nol secara mandiri.',
    contributionPoints: [
      'Menyusun halaman Discovery berisi karya pilihan, feed terbaru, serta peringkat komunitas.',
      'Merancang alur unggah karya, pengajuan komisi, pendaftaran lomba, dan koleksi favorit.',
    ],
    demoUrl: '',
    repoUrl: '',
  },
  {
    title: 'Uang Jajan Tracker',
    role: 'Mobile UI Developer (Tim berempat)',
    image: '/experiments/uang-jajan-tracker.webp',
    imageSize: { width: 960, height: 540 },
    frame: 'phone',
    crop: { scale: 1.5, origin: '50% 45%' },
    tags: ['Mobile UI', 'Tim'],
    alt: 'Layar Tambah Transaksi Uang Jajan Tracker di ponsel dengan pilihan kategori dan nominal.',
    seoTitle: 'Uang Jajan Tracker — Proyek Mobile UI oleh Rainer Simanjuntak',
    seoDescription:
      'Uang Jajan Tracker adalah aplikasi pencatat pemasukan dan pengeluaran harian di ponsel yang dikerjakan Constantine Rainer Simanjuntak bersama tim.',
    summary: 'Aplikasi ponsel ringkas untuk mencatat pemasukan dan pengeluaran harian beserta kategorinya.',
    overview:
      'Aplikasi pencatatan uang saku harian di ponsel yang memudahkan pengguna memantau pemasukan dan pengeluaran tanpa langkah yang rumit.',
    period: 'Mei–Jun 2026',
    problem:
      'Mencatat keuangan harian sering ditinggalkan ketika formulir pencatatan terasa lambat dan membutuhkan terlalu banyak layar.',
    solution:
      'Transaksi dipusatkan ke satu lembar ringkas dengan sakelar keluar-masuk, kategori cepat, catatan opsional, dan tanggal yang terisi otomatis.',
    team: 'Tim berempat',
    contribution: 'Saya berkolaborasi dalam tim berempat untuk merapikan ikon, layar beranda, profil, statistik, serta dokumentasi.',
    contributionSummary:
      'Saya berkontribusi bersama tiga rekan tim pada penyempurnaan antarmuka ponsel dan layar utama aplikasi.',
    contributionPoints: [
      'Membenahi ikon layar masuk agar tampil konsisten di perangkat seluler.',
      'Mengembangkan kode tampilan beranda, halaman profil, dan ringkasan statistik.',
      'Menyusun dokumentasi README proyek sebagai panduan tim.',
    ],
    demoUrl: '',
    repoUrl: 'https://github.com/Constanvel/UangJajanTracker',
    technical: {
      notes: [
        'Mencakup sakelar keluar-masuk terpadu, kategori makan, transport, hiburan, dan lainnya, serta pengisian tanggal otomatis.',
      ],
      teamContext: 'Dikembangkan oleh tim berempat pada repositori UangJajanTracker.',
    },
  },
  {
    title: 'AI Text Summarizer',
    role: 'Frontend & AI Integration (Mandiri)',
    image: '/experiments/ai-text-summarizer.webp',
    imageSize: { width: 960, height: 540 },
    crop: { scale: 1.62, origin: '70% 44%' },
    tags: ['Groq API', 'LLM'],
    alt: 'Antarmuka AI Text Summarizer dengan area teks input, opsi panjang ringkasan, dan tombol Ringkas.',
    seoTitle: 'AI Text Summarizer — Proyek LLM Groq oleh Rainer Simanjuntak',
    seoDescription:
      'AI Text Summarizer oleh Constantine Rainer Simanjuntak (Constanvel): alat peringkas teks panjang berbasis Groq LLM API dengan pilihan panjang ringkasan.',
    summary: 'Alat web cepat untuk mengubah teks panjang menjadi ringkasan singkat, sedang, atau panjang.',
    overview:
      'Aplikasi web ringkas untuk menempelkan artikel atau catatan panjang dan memperoleh intisari sesuai panjang yang diinginkan dalam hitungan detik.',
    period: 'Agu 2026',
    problem:
      'Membaca naskah atau artikel panjang menyita waktu saat pengguna hanya ingin memahami gagasan utamanya secara cepat.',
    solution:
      'Pengguna cukup menempelkan teks, memilih mode Singkat, Sedang, atau Panjang, lalu meringkas seketika lewat satu klik atau pintasan keyboard.',
    team: 'Dikerjakan sendiri',
    contribution: 'Saya membangun antarmuka dan integrasi Groq API proyek ini secara mandiri.',
    contributionSummary:
      'Saya merancang dan mengimplementasikan seluruh alur editor teks beserta integrasi peringkasan AI secara mandiri.',
    contributionPoints: [
      'Membangun editor input dengan penghitungan jumlah kata secara langsung saat mengetik.',
      'Menyediakan tiga preset panjang ringkasan serta dukungan pintasan Ctrl+Enter.',
    ],
    demoUrl: '',
    repoUrl: 'https://github.com/Constanvel/AI-Text-Summarizer',
    technical: {
      notes: [
        'Pemrosesan ringkasan berjalan di atas Groq API dengan penyesuaian prompt untuk hasil singkat, sedang, dan panjang.',
      ],
    },
  },
];

/** Bagian URL studi kasus: /karya/<slug>. */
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

export interface SkillWorkRef {
  label: string;
  slug: string;
  note?: string;
}

export interface Skill {
  area: string;
  items: SkillItem[];
  /** Ringkasan singkat penerapan teknologi. */
  tools?: string;
  /** Karya terkait yang menunjukkan pemakaiannya secara nyata. */
  works: SkillWorkRef[];
}

export const skills: Skill[] = [
  {
    area: 'Antarmuka Web',
    items: [
      { id: 'react', label: 'React 19' },
      { id: 'nextjs', label: 'Next.js 16' },
      { id: 'vite', label: 'Vite' },
      { id: 'tailwind', label: 'Tailwind CSS' },
    ],
    works: [
      { label: 'SMK Telkom Purwokerto', slug: 'smk-telkom-purwokerto', note: 'React, Vite' },
      { label: 'SAGARA', slug: 'sagara', note: 'Next.js, Tailwind' },
      { label: 'Lensa', slug: 'lensa', note: 'Next.js, Tailwind' },
    ],
  },
  {
    area: 'Bahasa & Data',
    items: [
      { id: 'typescript', label: 'TypeScript' },
      { id: 'javascript', label: 'JavaScript' },
      { id: 'supabase', label: 'Supabase' },
      { id: 'postgresql', label: 'PostgreSQL' },
    ],
    tools: 'HTML/CSS semantik, skema data, autentikasi, serta Laravel + Inertia.',
    works: [
      { label: 'HyTrack', slug: 'hytrack', note: 'TypeScript, Laravel' },
      { label: 'SMK Telkom Purwokerto', slug: 'smk-telkom-purwokerto', note: 'Supabase' },
      { label: 'Lensa', slug: 'lensa', note: 'TypeScript, Supabase' },
    ],
  },
  {
    area: 'Integrasi AI',
    items: [{ id: 'llm-apis', label: 'LLM APIs' }],
    tools: 'Asisten tanya jawab, pemilih jurusan, cadangan penyedia, dan pembatas biaya.',
    works: [
      { label: 'SMK Telkom Purwokerto', slug: 'smk-telkom-purwokerto', note: 'STELA & NextTel' },
      { label: 'AI Text Summarizer', slug: 'ai-text-summarizer', note: 'Groq API' },
    ],
  },
  {
    area: 'Desain & Pengujian',
    items: [
      { id: 'figma', label: 'Figma' },
      { id: 'git', label: 'Git' },
      { id: 'nodejs', label: 'Node.js' },
    ],
    tools: 'Translasi Figma ke kode, navigasi keyboard/sentuh, dan uji browser lintas viewport.',
    works: [
      { label: 'SMK Telkom Purwokerto', slug: 'smk-telkom-purwokerto', note: 'School Tour' },
      { label: 'SAGARA', slug: 'sagara', note: 'Playwright QA' },
    ],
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

export type JourneyCategory = 'learning' | 'achievement';

export interface JourneyMilestone {
  id: string;
  year: '2025' | '2026' | 'Berjalan';
  period: string;
  title: string;
  org: string;
  categories: JourneyCategory[];
  summary: string;
  detail?: string;
  cert?: { href: string; label: string };
}

/**
 * Gabungan kronologis Jejak Belajar & Pencapaian, dikelompokkan per tahun tanpa duplikasi.
 * Status peserta, finalis, dan penyelesaian program ditulis faktual sesuai dokumen.
 */
export const journeyMilestones: JourneyMilestone[] = [
  {
    id: 'sevent-9-uiux-finalis',
    year: '2025',
    period: '15 Okt–11 Des',
    title: 'Finalis UI/UX Design — Sevent 9.0',
    org: 'Telkom University Purwokerto',
    categories: ['achievement'],
    summary: 'Terpilih sebagai finalis pada kompetisi desain UI/UX Sevent 9.0.',
    cert: { href: '/certs/sevent-9-uiux-finalis.pdf', label: 'Sertifikat finalis' },
  },
  {
    id: 'klub-ai-sekolah',
    year: '2026',
    period: '2026',
    title: 'Klub AI sekolah',
    org: 'SMK Telkom Purwokerto',
    categories: ['learning'],
    summary: 'Mendalami model bahasa bersama klub sekolah, dari pembuatan purwarupa hingga demo.',
  },
  {
    id: 'toeic-excellence',
    year: '2026',
    period: 'Jan–Mar',
    title: 'TOEIC Excellence Program',
    org: 'English Discoveries · Edusoft, anak perusahaan ETS',
    categories: ['learning', 'achievement'],
    summary: 'Menyelesaikan program pembelajaran dan persiapan bahasa Inggris English Discoveries.',
    cert: { href: '/certs/toeic-excellence-program.pdf', label: 'Sertifikat program' },
  },
  {
    id: 'seminar-uiux-utam',
    year: '2026',
    period: 'Feb',
    title: 'Seminar Nasional UI/UX Design',
    org: 'HIMASI Universitas Widyatama · WISE InnoVera 2026',
    categories: ['learning'],
    summary: 'Mengikuti seminar nasional bertema “Smart Design for the New Era”.',
    cert: { href: '/certs/seminar-nasional-uiux.webp', label: 'Sertifikat seminar' },
  },
  {
    id: 'wise-innovera-competition',
    year: '2026',
    period: 'Feb',
    title: 'National UI/UX Design Competition — WISE InnoVera',
    org: 'Universitas Widyatama',
    categories: ['achievement'],
    summary: 'Berpartisipasi sebagai peserta kompetisi desain UI/UX tingkat nasional.',
    cert: { href: '/certs/wise-innovera-uiux.webp', label: 'Sertifikat peserta' },
  },
  {
    id: 'ai-ready-asean',
    year: '2026',
    period: 'Mar',
    title: 'AI Ready ASEAN',
    org: 'ASEAN Foundation · didukung Google.org',
    categories: ['learning', 'achievement'],
    summary: 'Menuntaskan seluruh modul pembelajaran kecerdasan buatan berdurasi 12 jam.',
    cert: { href: '/certs/ai-ready-asean.pdf', label: 'Sertifikat AI Ready ASEAN' },
  },
  {
    id: 'efun-ted-like',
    year: '2026',
    period: 'Jun',
    title: 'English Fun (E-Fun) — TED-like Presentation',
    org: 'Cabang Dinas Pendidikan Wilayah X, Jawa Tengah',
    categories: ['achievement'],
    summary: 'Tampil sebagai peserta presentasi berbahasa Inggris bergaya TED-like.',
    cert: { href: '/certs/efun-ted-like-presentation.pdf', label: 'Sertifikat peserta' },
  },
  {
    id: 'ai-ignition-training',
    year: '2026',
    period: 'Agu',
    title: 'AI Ignition Training',
    org: 'KUMPUL.ID · AI Opportunity Fund bersama Google.org & AVPN',
    categories: ['learning', 'achievement'],
    summary: 'Menyelesaikan pelatihan 30 JP lintas sembilan modul kecerdasan buatan.',
    detail: 'Cakupan materi meliputi prompt engineering, large language models (LLM), dan penerapan AI yang bertanggung jawab.',
    cert: { href: '/certs/ai-ignition-training.webp', label: 'Sertifikat pelatihan' },
  },
  {
    id: 'google-ai-educators',
    year: '2026',
    period: 'Agu',
    title: 'AI Google untuk Pendidik Sekolah Dasar dan Menengah',
    org: 'Google',
    categories: ['learning', 'achievement'],
    summary: 'Menyelesaikan seluruh rangkaian kursus AI dari Google dengan skor 100.',
    cert: { href: '/certs/google-ai-educators.webp', label: 'Kredensial Google' },
  },
  {
    id: 'proyek-pribadi',
    year: 'Berjalan',
    period: 'Berkelanjutan',
    title: 'Proyek pribadi',
    org: 'React, Tailwind, dan Node',
    categories: ['learning'],
    summary: 'Membangun proyek antarmuka web mandiri dari tahap desain hingga rilis publik.',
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
