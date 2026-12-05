import { contacts, identity, isValidLink, slug, type Learning, type Project } from './content.ts';

/**
 * Satu sumber konfigurasi URL publik produksi (contoh: 'https://rainer.example').
 * Biarkan kosong ('') sampai domain produksi siap, atau isi lewat env `VITE_SITE_URL` saat build.
 * Selama kosong, canonical absolut, sitemap.xml, dan properti `url` absolut di JSON-LD dilewati.
 */
export const SITE_URL = '';

const BLOCKED_HOSTS = new Set(['localhost', '127.0.0.1', '0.0.0.0', 'portofolio-rainer.vercel.app']);

/** Mengembalikan origin URL publik yang valid, atau null bila belum dikonfigurasi. */
export function getSiteUrl(override?: string): string | null {
  const envUrl =
    typeof import.meta !== 'undefined'
      ? (import.meta as { env?: Record<string, string> }).env?.VITE_SITE_URL
      : undefined;
  const raw = (override ?? envUrl ?? SITE_URL).trim();
  if (!raw) return null;
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return null;
    if (!parsed.hostname.includes('.') || BLOCKED_HOSTS.has(parsed.hostname.toLowerCase())) return null;
    return parsed.origin;
  } catch {
    return null;
  }
}

export const projectPath = (project: Project | string): string =>
  `/karya/${typeof project === 'string' ? project : slug(project)}`;

export const certSlug = (href: string): string =>
  (href.split('/').pop() ?? '').replace(/\.[^.]+$/, '');

export const certPath = (href: string): string => `/sertifikat/${certSlug(href)}`;

export const HOME_META = {
  title: 'Constantine Rainer Simanjuntak | Portofolio Web Developer',
  description:
    'Portofolio Constantine Rainer Simanjuntak, web developer. Lihat proyek SMK Telkom Purwokerto, HyTrack, dan SAGARA Rumah Sunat Modern.',
};

export function projectMeta(project: Project) {
  return {
    title: `${project.title} | Proyek Rainer Simanjuntak`,
    description: `${project.title} — ${project.summary} ${project.contribution}`.trim(),
  };
}

export function certMeta(item: Learning | null) {
  if (!item) {
    return {
      title: 'Sertifikat tidak ditemukan | Portofolio Rainer Simanjuntak',
      description: 'Halaman sertifikat yang diminta tidak tersedia di portofolio Constantine Rainer Simanjuntak.',
    };
  }
  return {
    title: `${item.title} | Sertifikat Rainer Simanjuntak`,
    description: `${item.title} — ${item.org} (${item.date}). ${item.concrete}`.trim(),
  };
}

export function profileJsonLd(siteUrl: string | null) {
  const sameAs = contacts.filter(c => c.href.startsWith('http') && isValidLink(c.href)).map(c => c.href);
  const person: Record<string, unknown> = {
    '@type': 'Person',
    name: identity.fullName,
    alternateName: identity.name,
    jobTitle: identity.role,
    description: identity.intro,
    sameAs,
  };
  if (siteUrl) person.url = `${siteUrl}/`;

  const page: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    mainEntity: person,
  };
  if (siteUrl) page.url = `${siteUrl}/`;
  return page;
}
