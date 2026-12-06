/**
 * SATU-SATUNYA FILE KONTEN.
 * Sumber: portofolio lama (portofolio-rainer.vercel.app, js/data.js, js/i18n.js & sertifikat),
 * demo publik, serta kode dan dokumentasi repo publik (diperiksa 6 Des 2026). Nilai kosong ('') sengaja dibiarkan:
 * tautan kosong/tidak valid tidak ditampilkan, proyek tanpa `image` mendapat sampul tipografis khusus proyek.
 */

export const identity = {
  name: 'Rainer',
  fullName: 'Constantine Rainer Simanjuntak',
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
  /** Hasil tim / pembagian kerja bersama tim. */
  team: string;
  layout: { screen: string; text: string }[];
  source: { label: string; href: string };
}

/** Keputusan desain nyata berbasis bukti kode atau dokumentasi untuk detail proyek. */
export interface DesignDecision {
  heading: string;
  problem: string;
  choice: string;
  contribution: string;
  source?: { label: string; href: string };
}

export interface Project {
  title: string;
  /** Label ringkas untuk pintasan. Kosong = memakai title. */
  shortTitle?: string;
  /** Label ringkas untuk indeks proyek. */
  indexLabel?: string;
  /** Peran atau kontribusi konkret di hero dan kartu utama. */
  roleTag?: string;
  /** Caption pendek yang tampil utuh pada pratinjau hero. */
  heroCaption?: string;
  /** Screenshot di /public. Kosong = sampul tipografis. */
  image: string;
  /** Screenshot ponsel opsional untuk pratinjau mobile atau panel detail. */
  mobileImage?: string;
  /** Crop screenshot (CSS object-position). */
  focus?: string;
  /** Crop pembesaran untuk thumbnail arsip agar fungsi produk terlihat jelas. */
  crop?: { scale: number; origin: string };
  /** Bingkai khusus untuk screenshot portrait ponsel di arsip. */
  frame?: 'phone';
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
  /** Susunan tim menurut sumber (termasuk konteks commit bila relevan, ditampilkan sekali di detail). */
  team: string;
  demoUrl: string;
  repoUrl: string;
  caseStudy?: CaseStudy;
  decision?: DesignDecision;
}

export const projects: Project[] = [
  {
    title: 'Website SMK Telkom Purwokerto',
    shortTitle: 'SMK Telkom Purwokerto',
    indexLabel: 'SMK Telkom',
    roleTag: 'Frontend · School Tour interaktif',
    heroCaption:
      'School Tour SMK Telkom Purwokerto: peta kampus interaktif dengan label gedung dan kontrol geser.',
    image: '/works/smk-school-tour.webp',
    mobileImage: '/works/smk-school-tour-mobile.webp',
    alt: 'School Tour SMK Telkom Purwokerto: peta kampus isometrik dengan label gedung, pin lokasi, tombol arah, dan slider geser.',
    summary: 'Situs resmi sekolah yang memuat info SPMB, jurusan, bursa kerja, fasilitas kampus, dan dua asisten AI.',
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
      'Saya mengerjakan mayoritas antarmuka frontend situs ini bersama tim Flexbox, termasuk membangun peta interaktif School Tour dari desain Figma tim.',
    tags: ['React', 'Vite', 'Pointer Events', 'LLM'],
    team: 'Tim Flexbox (4 kontributor); 820 dari 1.043 commit di repo berasal dari kontribusi frontend saya.',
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
        alt: 'School Tour di ponsel: pin tanpa label menumpuk, slider dengan jempol besar dan tombol arah di kanan kiri.',
      },
      markers: [
        { x: 59.4, y: 47.6, label: 'Hotspot gedung: pilih untuk membuka info fasilitas' },
        { x: 16.5, y: 85.6, label: 'Tombol arah: geser peta tanpa menyeret' },
        { x: 28.6, y: 85.6, label: 'Slider: posisi peta, bisa diseret atau dipakai dengan keyboard' },
      ],
      need: 'Calon siswa dan orang tua perlu mengenali letak gedung dan fasilitas sekolah sebelum berkunjung langsung ke kampus.',
      mine: [
        'Panning peta memakai Pointer Events dengan touch-action: pan-y pinch-zoom supaya gulir vertikal halaman tidak terganggu.',
        'Navigasi tanpa seret melalui tombol arah kiri/kanan, slider yang tersinkron dengan posisi peta, serta tombol keyboard ArrowLeft, ArrowRight, Home, dan End.',
        'Pemetaan 12 hotspot pin ke 11 profil fasilitas (dua titik Gedung D berbagi satu profil), target sentuh minimal 44 × 44 px, dan petunjuk geser satu kali di localStorage.',
        'Skrip uji browser lintas lebar layar (320 sampai 1920 px) serta catatan keputusan implementasi di campus-explorer.md.',
      ],
      team: 'Desain visual peta, pin, dan ikon berasal dari Figma tim Flexbox (4 kontributor). Konten fasilitas, bagian halaman lain, dan penyelarasan teks dikerjakan bersama tim, sementara saya menulis 820 dari 1.043 commit di repo.',
      layout: [
        {
          screen: 'Desktop',
          text: 'Nama gedung tampil sebagai label di atas setiap pin, sedangkan slider lebar dengan tombol arah di kedua ujung memberi kendali geser tanpa harus menyeret.',
        },
        {
          screen: 'Ponsel',
          text: 'Label gedung disembunyikan secara default agar tidak saling menumpuk di layar sempit. Pin tetap bisa diketuk (target minimal 44 × 44 px) untuk membuka detail fasilitas, dan pengunjung bisa menggeser peta lewat slider berjempol besar atau tombol arah.',
        },
      ],
      source: {
        label: 'Catatan implementasi di repo (campus-explorer.md)',
        href: 'https://github.com/flexbox-studiocode/smk-telkom-purwokerto/blob/main/frontend/docs/campus-explorer.md',
      },
    },
  },
  {
    title: 'HyTrack',
    indexLabel: 'HyTrack',
    roleTag: 'Frontend · Tiket & check-in',
    image: '/works/hytrack-antrean.webp',
    mobileImage: '/works/hytrack-antrean-mobile.webp',
    alt: 'Tiket kunjungan HyTrack (mode prototipe, data contoh): nomor antrean B-014, poliklinik, dokter, dan batas berangkat serta check-in.',
    summary: 'Pilih poliklinik dan dokter, lalu pantau tiket antrean rawat jalan hingga batas waktu berangkat dan check-in.',
    period: 'Nov–Des 2026',
    contribution:
      'Saya membangun alur antarmuka pasien untuk tiket kunjungan dan layar check-in di Laravel, Inertia, dan React bersama satu rekan tim.',
    tags: ['Laravel', 'Inertia', 'React', 'TypeScript'],
    team: 'Dikerjakan berdua; saya menulis 117 dari 138 commit di repo backoffice--Hytrack.',
    demoUrl: 'https://hytrack-laravel.vercel.app',
    repoUrl: 'https://github.com/Constanvel/backoffice--Hytrack',
    decision: {
      heading: 'Memisahkan batas berangkat dan check-in agar pasien tidak terlambat',
      problem:
        'Pasien rawat jalan sering bingung kapan harus berangkat dari rumah dan sampai jam berapa tiket mereka masih berlaku sebelum ditandai tidak hadir, serta khawatir QR gagal dipindai di meja rumah sakit.',
      choice:
        'Di layar Tiket kunjungan (visit.tsx), batas waktu ditarik keluar menjadi kartu peringatan tepat di bawah nomor antrean: judul besar "Berangkat sebelum 12.20", batas "Check-in paling lambat 12.45, 15 menit sebelum praktik dimulai", dan catatan transparan bahwa estimasi perjalanan ±25 menit hanyalah perkiraan umum. Status "Belum check-in · batas 12.45" diulang di bawahnya, lalu di halaman check-in (CheckInTicket.php), QR bertanda tangan HMAC selalu disertai opsi nomor check-in manual (HT-...) sebagai cadangan.',
      contribution:
        'Saya mengimplementasikan layar tiket kunjungan, status koneksi real-time, halaman QR check-in beserta mode nomor manual, serta aturan validasi tiket bersama satu rekan tim.',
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
    image: '/works/sagara.webp',
    mobileImage: '/works/sagara-mobile.webp',
    alt: 'Beranda SAGARA: judul “Langkah berani si jagoan, dimulai di sini.”, tombol Daftar Khitan dan Lihat Paket, serta galeri foto.',
    summary: 'Pelajari layanan khitan modern di Banteran, Sumbang, lalu langsung lanjutkan ke konsultasi WhatsApp atau pendaftaran.',
    period: 'Okt–Nov 2026',
    contribution:
      'Saya membangun antarmuka beranda, katalog layanan, paket, kontak, dan tombol konsultasi mengambang dari Figma tim Flexbox.',
    tags: ['Next.js', 'TypeScript', 'Tailwind'],
    team: 'Proyek klien tim Flexbox; saya menulis 67 dari 69 commit di repo Sagara.',
    demoUrl: 'https://sagara-vert.vercel.app/',
    repoUrl: 'https://github.com/Constanvel/Sagara',
    decision: {
      heading: 'Menghubungkan kartu layanan langsung ke konsultasi WhatsApp',
      problem:
        'Orang tua yang mencari layanan khitan sering ragu menentukan kategori yang tepat (anak, bayi, dewasa, kebutuhan khusus, atau khitan gemuk) dan enggan menjelaskan konteks dari awal saat menghubungi admin.',
      choice:
        'Setiap kartu di halaman /layanan (ServiceCard.tsx) punya dua jalur langsung tanpa halaman perantara yang berbelit: mengetuk kartu membuka WhatsApp dengan pesan konsultasi yang sudah terisi sesuai layanan yang dipilih, sedangkan tautan "Daftar layanan" membawa parameter ?layanan=<id> ke formulir pendaftaran. Bagi keluarga yang masih ragu, tersedia blok "Belum yakin memilih layanan?" dan tombol konsultasi mengambang yang bisa ditutup serta diingat lewat localStorage. Layanan yang tarifnya belum final diberi label jujur "Konfirmasi admin".',
      contribution:
        'Saya mengimplementasikan halaman beranda, /layanan, /paket, /kontak, dan komponen konsultasi mengambang dengan Next.js, TypeScript, dan Tailwind, lalu memverifikasi alurnya lewat pengujian Playwright lintas lebar layar.',
      source: {
        label: 'Dokumentasi QA layanan dan kontak (SERVICES-CONTACT-QA.md)',
        href: 'https://github.com/Constanvel/Sagara/blob/main/docs/SERVICES-CONTACT-QA.md',
      },
    },
  },
];

/** Arsip karya di bawah proyek unggulan, dari portofolio lama (js/data.js). */
export const archive: Project[] = [
  {
    title: 'Lensa',
    image: '/experiments/lensa.webp',
    crop: { scale: 1.56, origin: '50% 18%' },
    tags: ['Next.js', 'Tailwind', 'Supabase'],
    alt: 'Lensa: tampilan state error “Something failed on our end”, dengan navigasi Read, Write, Account.',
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
