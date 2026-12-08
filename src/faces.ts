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
  context: string;
  ctaLabel: string;
  ctaAriaLabel: string;
  action: FaceAction;
  /** Normal sisi di koordinat lokal kubus. */
  normal: readonly [number, number, number];
}

const schoolTour = projects[0];
const hytrack = projects[1];
const sagara = projects[2];
const primaryEmail = contacts.find(c => c.href.startsWith('mailto:') && isValidLink(c.href));

/**
 * Satu sumber kebenaran untuk keenam sisi kubus "Arsip Enam Sisi".
 * Judul, konteks, aset, dan tujuan CTA diturunkan langsung dari src/content.ts.
 */
export const CUBE_FACES: readonly CubeFaceMeta[] = [
  {
    id: 'front',
    order: 0,
    positionLabel: 'Depan',
    title: 'School Tour',
    context: schoolTour.shortTitle || schoolTour.title,
    ctaLabel: 'Buka studi kasus',
    ctaAriaLabel: `Buka studi kasus ${schoolTour.title}`,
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
    context: 'Tiket antrean B-014 · berangkat & check-in',
    ctaLabel: 'Buka studi kasus',
    ctaAriaLabel: `Buka studi kasus ${hytrack.title}`,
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
    title: 'Arsip',
    context: `${archive.length} proyek eksplorasi · Lensa hingga AI Summarizer`,
    ctaLabel: 'Lihat arsip',
    ctaAriaLabel: 'Lihat arsip lengkap proyek eksplorasi',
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
    context: 'Rumah Sunat Modern · Layanan ke konsultasi',
    ctaLabel: 'Buka studi kasus',
    ctaAriaLabel: `Buka studi kasus ${sagara.title}`,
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
    context: `“${identity.quote}”`,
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
    context: primaryEmail ? primaryEmail.value : identity.fullName,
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
