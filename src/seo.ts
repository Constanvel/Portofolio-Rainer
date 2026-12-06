import { contacts, identity, isValidLink, projects, skills, slug, type Learning, type Project } from './content.ts';

/**
 * Satu sumber konfigurasi URL publik produksi.
 * Dapat ditimpa lewat env `VITE_SITE_URL` saat build bila berpindah domain.
 */
export const SITE_URL = 'https://rainer-portofolio.vercel.app';
export const SITE_NAME = 'Portofolio Constantine Rainer Simanjuntak';
export const OG_DEFAULT_IMAGE = '/works/smk-school-tour.webp';
export const OG_DEFAULT_IMAGE_ALT =
  'School Tour SMK Telkom Purwokerto: peta kampus interaktif dengan label gedung dan kontrol geser.';

const BLOCKED_HOSTS = new Set(['localhost', '127.0.0.1', '0.0.0.0', 'portofolio-rainer.vercel.app']);

/** Mengembalikan origin URL publik yang valid, atau null bila tidak valid. */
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

export function absUrl(siteUrl: string | null, pathOrUrl: string): string | null {
  if (!pathOrUrl) return null;
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  if (!siteUrl) return null;
  const normalized = pathOrUrl.startsWith('/') ? pathOrUrl : `/${pathOrUrl}`;
  return `${siteUrl}${normalized}`;
}

export const projectPath = (project: Project | string): string =>
  `/karya/${typeof project === 'string' ? project : slug(project)}`;

export const certSlug = (href: string): string =>
  (href.split('/').pop() ?? '').replace(/\.[^.]+$/, '');

export const certPath = (href: string): string => `/sertifikat/${certSlug(href)}`;

export interface PageMeta {
  title: string;
  description: string;
  type: 'website' | 'article';
  image: string;
  imageAlt: string;
}

export const HOME_META: PageMeta = {
  title: 'Constantine Rainer Simanjuntak | Frontend Developer & Portofolio',
  description:
    'Portofolio Constantine Rainer Simanjuntak, frontend developer dan siswa PPLG SMK Telkom Purwokerto. Lihat studi kasus School Tour, HyTrack, dan SAGARA.',
  type: 'website',
  image: OG_DEFAULT_IMAGE,
  imageAlt: OG_DEFAULT_IMAGE_ALT,
};

export function projectMeta(project: Project): PageMeta {
  const image = project.image || OG_DEFAULT_IMAGE;
  return {
    title: `${project.title} | Studi Kasus Rainer Simanjuntak`,
    description: `${project.title}: ${project.summary} ${project.contribution}`.trim(),
    type: 'article',
    image,
    imageAlt: project.alt || `Tampilan proyek ${project.title}`,
  };
}

export function certMeta(item: Learning | null): PageMeta {
  if (!item) {
    return {
      title: 'Sertifikat tidak ditemukan | Portofolio Rainer Simanjuntak',
      description: 'Halaman sertifikat yang diminta tidak tersedia di portofolio Constantine Rainer Simanjuntak.',
      type: 'website',
      image: OG_DEFAULT_IMAGE,
      imageAlt: OG_DEFAULT_IMAGE_ALT,
    };
  }
  const certImage = item.cert && /\.(webp|png|jpe?g)$/i.test(item.cert.href) ? item.cert.href : OG_DEFAULT_IMAGE;
  return {
    title: `${item.title} | Sertifikat Rainer Simanjuntak`,
    description: `${item.title} (${item.org}, ${item.date}). ${item.concrete}`.trim(),
    type: 'article',
    image: certImage,
    imageAlt: item.cert?.label || item.title,
  };
}

export function profileJsonLd(siteUrl: string | null) {
  const sameAs = contacts.filter(c => c.href.startsWith('http') && isValidLink(c.href)).map(c => c.href);
  const knowsAbout = Array.from(new Set(skills.flatMap(group => group.items.map(item => item.label))));
  const image = absUrl(siteUrl, OG_DEFAULT_IMAGE);

  const person: Record<string, unknown> = {
    '@type': 'Person',
    name: identity.fullName,
    alternateName: identity.name,
    jobTitle: identity.role,
    description: identity.intro,
    affiliation: {
      '@type': 'EducationalOrganization',
      name: 'SMK Telkom Purwokerto',
    },
    knowsAbout,
    sameAs,
  };
  if (siteUrl) person.url = `${siteUrl}/`;
  if (image) person.image = image;

  const page: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    name: HOME_META.title,
    description: HOME_META.description,
    inLanguage: 'id',
    mainEntity: person,
  };
  if (siteUrl) {
    page.url = `${siteUrl}/`;
    page.hasPart = projects.map(p => ({
      '@type': 'CreativeWork',
      name: p.title,
      url: `${siteUrl}${projectPath(p)}`,
    }));
  }
  return page;
}

export function projectJsonLd(project: Project, siteUrl: string | null) {
  const url = siteUrl ? `${siteUrl}${projectPath(project)}` : null;
  const image = absUrl(siteUrl, project.image || OG_DEFAULT_IMAGE);
  const data: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    name: project.title,
    description: `${project.summary} ${project.contribution}`.trim(),
    inLanguage: 'id',
    author: {
      '@type': 'Person',
      name: identity.fullName,
      url: siteUrl ? `${siteUrl}/` : undefined,
    },
  };
  if (url) data.url = url;
  if (image) data.image = image;
  if (isValidLink(project.repoUrl)) data.codeRepository = project.repoUrl;
  if (isValidLink(project.demoUrl)) data.sameAs = project.demoUrl;
  if (project.tags?.length) data.keywords = project.tags.join(', ');
  return data;
}
