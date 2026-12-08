import { archive, contacts, identity, isValidLink, projects, slug, type Project } from './content';
import { projectPath } from './seo';

export type FaceId = 'front' | 'right' | 'back' | 'left' | 'top' | 'bottom';

export type FaceAction =
  | { kind: 'project'; project: Project; slug: string; href: string }
  | { kind: 'sheet'; sheet: 'archive' | 'about' | 'contact' };

export interface CubeFaceMeta {
  id: FaceId;
  order: number;
  positionLabel: string;
  title: string;
  /** Kontribusi singkat atau konteks terverifikasi yang tampil di luar kanvas. */
  summary: string;
  /** Label peran atau periode singkat di atas/samping ringkasan. */
  metaLabel: string;
  ctaLabel: string;
  ctaAriaLabel: string;
  /** Aset gambar utama untuk pratinjau cepat, fallback WebGL, dan sambungan transisi. */
  previewImage?: string;
  previewAlt?: string;
  action: FaceAction;
  /** Normal sisi di koordinat lokal kubus. */
  normal: readonly [number, number, number];
}

const schoolTour = projects[0];
const hytrack = projects[1];
const sagara = projects[2];
const primaryEmail = contacts.find(c => c.href.startsWith('mailto:') && isValidLink(c.href));

/**
 * Satu sumber kebenaran untuk keenam sisi "Galeri Spasial Rainer".
 * Seluruh judul, kontribusi terverifikasi, media, dan rute diturunkan langsung dari src/content.ts.
 */
export const CUBE_FACES: readonly CubeFaceMeta[] = [
  {
    id: 'front',
    order: 0,
    positionLabel: 'Depan',
    title: 'School Tour',
    metaLabel: `${schoolTour.shortTitle || schoolTour.title} · ${schoolTour.period}`,
    summary:
      'Peta kampus interaktif SMK Telkom Purwokerto — saya membangun mayoritas frontend situs ini bersama tim Flexbox dari desain Figma tim.',
    ctaLabel: 'Buka studi kasus',
    ctaAriaLabel: `Buka studi kasus ${schoolTour.title}`,
    previewImage: schoolTour.image,
    previewAlt: schoolTour.alt,
    action: {
      kind: 'project',
      project: schoolTour,
      slug: slug(schoolTour),
      href: projectPath(schoolTour),
    },
    normal: [0, 0, 1],
  },
  {
    id: 'right',
    order: 1,
    positionLabel: 'Kanan',
    title: hytrack.title,
    metaLabel: `Tiket & check-in · ${hytrack.period}`,
    summary: hytrack.contribution,
    ctaLabel: 'Buka studi kasus',
    ctaAriaLabel: `Buka studi kasus ${hytrack.title}`,
    previewImage: hytrack.image,
    previewAlt: hytrack.alt,
    action: {
      kind: 'project',
      project: hytrack,
      slug: slug(hytrack),
      href: projectPath(hytrack),
    },
    normal: [1, 0, 0],
  },
  {
    id: 'back',
    order: 2,
    positionLabel: 'Belakang',
    title: 'Arsip Karya',
    metaLabel: `${archive.length} proyek eksplorasi`,
    summary:
      'Eksperimen mandiri dan proyek tim: Lensa, Artvault, Uang Jajan Tracker, serta AI Text Summarizer.',
    ctaLabel: 'Lihat arsip',
    ctaAriaLabel: 'Lihat arsip lengkap proyek eksplorasi',
    previewImage: archive[1]?.image,
    previewAlt: archive[1]?.alt,
    action: {
      kind: 'sheet',
      sheet: 'archive',
    },
    normal: [0, 0, -1],
  },
  {
    id: 'left',
    order: 3,
    positionLabel: 'Kiri',
    title: sagara.shortTitle || sagara.title,
    metaLabel: `Rumah Sunat Modern · ${sagara.period}`,
    summary: sagara.contribution,
    ctaLabel: 'Buka studi kasus',
    ctaAriaLabel: `Buka studi kasus ${sagara.title}`,
    previewImage: sagara.image,
    previewAlt: sagara.alt,
    action: {
      kind: 'project',
      project: sagara,
      slug: slug(sagara),
      href: projectPath(sagara),
    },
    normal: [-1, 0, 0],
  },
  {
    id: 'top',
    order: 4,
    positionLabel: 'Atas',
    title: 'Tentang',
    metaLabel: identity.role,
    summary: `“${identity.quote}” — ${identity.intro}`,
    ctaLabel: 'Buka profil',
    ctaAriaLabel: 'Buka profil ringkas, keahlian, dan sertifikat',
    action: {
      kind: 'sheet',
      sheet: 'about',
    },
    normal: [0, 1, 0],
  },
  {
    id: 'bottom',
    order: 5,
    positionLabel: 'Bawah',
    title: 'Kontak',
    metaLabel: identity.fullName,
    summary: primaryEmail
      ? `Terbuka untuk kolaborasi proyek web dan lomba. Hubungi lewat ${primaryEmail.value} atau GitHub.`
      : 'Terbuka untuk kolaborasi proyek web dan lomba.',
    ctaLabel: 'Buka kontak',
    ctaAriaLabel: 'Buka informasi kontak terverifikasi',
    action: {
      kind: 'sheet',
      sheet: 'contact',
    },
    normal: [0, -1, 0],
  },
];

export const FACE_ORDER: readonly FaceId[] = CUBE_FACES.map(f => f.id);

export function getFaceMeta(id: FaceId): CubeFaceMeta {
  return CUBE_FACES.find(f => f.id === id) ?? CUBE_FACES[0];
}

export function isFaceId(value: unknown): value is FaceId {
  return typeof value === 'string' && FACE_ORDER.includes(value as FaceId);
}

/** Memetakan proyek studi kasus/arsip ke sisi kubus yang sesuai (untuk URL langsung & tombol Back). */
export function faceForProject(project: Project | null): FaceId {
  if (!project) return 'front';
  const id = slug(project);
  if (id === slug(schoolTour)) return 'front';
  if (id === slug(hytrack)) return 'right';
  if (id === slug(sagara)) return 'left';
  return 'back';
}

export function stepFace(current: FaceId, delta: 1 | -1): FaceId {
  const index = FACE_ORDER.indexOf(current);
  const next = (index + delta + FACE_ORDER.length) % FACE_ORDER.length;
  return FACE_ORDER[next];
}
