/**
 * SATU-SATUNYA FILE KONTEN.
 * Ganti identitas, karya, dan kontak di sini. Nilai kosong ('') sengaja dibiarkan
 * agar mudah dilengkapi: tautan kosong/tidak valid tidak akan ditampilkan,
 * dan proyek tanpa `image` otomatis mendapat sampul tipografis dari judulnya.
 */

export const identity = {
  name: 'Rainer',
  role: 'Web Developer',
  studio: 'Flexbox Studio',
  /** Satu kalimat perkenalan di hero. */
  intro: 'Saya fokus pada detail antarmuka: tata letak yang presisi, interaksi yang halus, dan halaman yang tetap cepat di layar apa pun.',
  quote: 'Jangan lelah untuk memperbaiki diri',
  /** Paragraf pendek di bagian Tentang. Sesuaikan dengan pekerjaan Anda. */
  about:
    'Bersama Flexbox Studio, saya mengerjakan website dari rancangan hingga siap dipakai: menyusun halaman yang responsif, menjaga performa, dan memastikan setiap detail tetap mudah dirawat setelah diluncurkan.',
};

export interface Project {
  title: string;
  /** Label ringkas untuk indeks proyek. Kosong = memakai title. */
  shortTitle?: string;
  /** Path screenshot di /public, mis. '/karya/hytrack.webp'. Kosong = sampul tipografis. */
  image: string;
  /** Crop screenshot (CSS object-position), mis. 'center top' atau '30% 0%'. */
  focus?: string;
  /** Teks alternatif screenshot. */
  alt?: string;
  /** Kontribusi Anda yang terverifikasi. Kosong = tidak ditampilkan. */
  contribution: string;
  /** Deskripsi singkat untuk panel detail. */
  description: string;
  /** Tautan studi kasus/detail (http/https). */
  detailUrl: string;
  /** Tautan demo atau situs langsung (http/https). */
  demoUrl: string;
}

export const projects: Project[] = [
  {
    title: 'Website SMK Telkom Purwokerto',
    shortTitle: 'SMK Telkom Purwokerto',
    image: '',
    contribution: '',
    description: '',
    detailUrl: '',
    demoUrl: '',
  },
  {
    title: 'HyTrack',
    image: '',
    contribution: '',
    description: '',
    detailUrl: '',
    demoUrl: '',
  },
  {
    title: 'Planet Shoes',
    image: '',
    contribution: '',
    description: '',
    detailUrl: '',
    demoUrl: '',
  },
];

export interface Contact {
  label: string;
  /** Teks yang tampil, mis. 'nama@domain.com'. */
  value: string;
  /** Tujuan tautan: 'mailto:...', 'https://...', atau 'tel:...'. */
  href: string;
}

export const contacts: Contact[] = [
  { label: 'Email', value: '', href: '' },
  { label: 'LinkedIn', value: '', href: '' },
  { label: 'GitHub', value: '', href: '' },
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
