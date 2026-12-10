import { archive, contacts, identity, isValidLink, projects, skills, slug, type Learning, type Project } from './content.ts';

/**
 * Satu sumber konfigurasi URL publik produksi.
 * Dapat ditimpa lewat env `VITE_SITE_URL` saat build bila diperlukan.
 */
export const SITE_URL = 'https://rainer.my.id';
export const SITE_NAME = 'Rainer';
export const SITE_LANG = 'id-ID';
export const OG_DEFAULT_IMAGE = '/works/smk-school-tour.webp';
export const OG_DEFAULT_IMAGE_WIDTH = 1440;
export const OG_DEFAULT_IMAGE_HEIGHT = 900;
export const OG_DEFAULT_IMAGE_ALT =
  'School Tour SMK Telkom Purwokerto: peta kampus interaktif dengan label gedung dan kontrol geser.';

export const ROBOTS_INDEX = 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';
export const ROBOTS_NOINDEX_FOLLOW = 'noindex, follow';
export const ROBOTS_NOINDEX_NOFOLLOW = 'noindex, nofollow';

const BLOCKED_HOSTS = new Set(['localhost', '127.0.0.1', '0.0.0.0', 'portofolio-rainer.vercel.app', 'rainer-portofolio.vercel.app']);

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
  imageWidth?: number;
  imageHeight?: number;
  imageAlt: string;
  robots: string;
}

export const HOME_META: PageMeta = {
  title: 'Constantine Rainer Simanjuntak — Frontend Developer & Portfolio',
  description:
    'Portofolio Constantine Rainer Simanjuntak (Rainer), frontend developer yang berfokus pada pengembangan website, UI/UX, dan pengalaman digital. Jelajahi karya dan perjalanan saya.',
  type: 'website',
  image: OG_DEFAULT_IMAGE,
  imageWidth: OG_DEFAULT_IMAGE_WIDTH,
  imageHeight: OG_DEFAULT_IMAGE_HEIGHT,
  imageAlt: OG_DEFAULT_IMAGE_ALT,
  robots: ROBOTS_INDEX,
};

export const NOT_FOUND_META: PageMeta = {
  title: 'Halaman Tidak Ditemukan (404) — Rainer',
  description: 'Halaman yang Anda cari tidak tersedia di portofolio Constantine Rainer Simanjuntak.',
  type: 'website',
  image: OG_DEFAULT_IMAGE,
  imageWidth: OG_DEFAULT_IMAGE_WIDTH,
  imageHeight: OG_DEFAULT_IMAGE_HEIGHT,
  imageAlt: OG_DEFAULT_IMAGE_ALT,
  robots: ROBOTS_NOINDEX_NOFOLLOW,
};

export function projectMeta(project: Project): PageMeta {
  const image = project.image || OG_DEFAULT_IMAGE;
  return {
    title: project.seoTitle || `${project.title} — Studi Kasus Rainer Simanjuntak`,
    description: project.seoDescription || `${project.title}: ${project.overview} ${project.contribution}`.trim(),
    type: 'article',
    image,
    imageWidth: project.imageSize?.width ?? OG_DEFAULT_IMAGE_WIDTH,
    imageHeight: project.imageSize?.height ?? OG_DEFAULT_IMAGE_HEIGHT,
    imageAlt: project.alt || `Tampilan proyek ${project.title}`,
    robots: ROBOTS_INDEX,
  };
}

export function certMeta(item: Learning | null): PageMeta {
  if (!item) {
    return {
      title: 'Sertifikat Tidak Ditemukan — Rainer',
      description: 'Halaman sertifikat yang diminta tidak tersedia di portofolio Constantine Rainer Simanjuntak.',
      type: 'website',
      image: OG_DEFAULT_IMAGE,
      imageWidth: OG_DEFAULT_IMAGE_WIDTH,
      imageHeight: OG_DEFAULT_IMAGE_HEIGHT,
      imageAlt: OG_DEFAULT_IMAGE_ALT,
      robots: ROBOTS_NOINDEX_NOFOLLOW,
    };
  }
  const certImage = item.cert && /\.(webp|png|jpe?g)$/i.test(item.cert.href) ? item.cert.href : OG_DEFAULT_IMAGE;
  return {
    title: `${item.title} — Sertifikat Rainer Simanjuntak`,
    description: `${item.title} (${item.org}, ${item.date}). ${item.concrete}`.trim(),
    type: 'article',
    image: certImage,
    imageAlt: item.cert?.label || item.title,
    robots: ROBOTS_NOINDEX_FOLLOW,
  };
}

function buildPersonNode(siteUrl: string | null) {
  const sameAs = contacts.filter(c => c.href.startsWith('http') && isValidLink(c.href)).map(c => c.href);
  const knowsAbout = Array.from(
    new Set([...skills.flatMap(group => group.items.map(item => item.label)), 'Frontend Development', 'UI/UX Design'])
  );

  const person: Record<string, unknown> = {
    '@type': 'Person',
    name: identity.fullName,
    givenName: 'Constantine Rainer',
    familyName: 'Simanjuntak',
    alternateName: [identity.name, 'Rainer Simanjuntak', identity.handle],
    jobTitle: 'Frontend Developer',
    description: identity.intro,
    affiliation: {
      '@type': 'EducationalOrganization',
      name: identity.school,
    },
    knowsAbout,
    sameAs,
  };
  if (siteUrl) {
    person['@id'] = `${siteUrl}/#person`;
    person.url = `${siteUrl}/`;
  }
  return person;
}

function buildWebsiteNode(siteUrl: string | null) {
  const site: Record<string, unknown> = {
    '@type': 'WebSite',
    name: SITE_NAME,
    alternateName: [identity.fullName, `Portofolio ${identity.fullName}`],
    description: HOME_META.description,
    inLanguage: SITE_LANG,
  };
  if (siteUrl) {
    site['@id'] = `${siteUrl}/#website`;
    site.url = `${siteUrl}/`;
    site.publisher = { '@id': `${siteUrl}/#person` };
  }
  return site;
}

export function profileJsonLd(siteUrl: string | null) {
  const allWorks = [...projects, ...archive];
  const person = buildPersonNode(siteUrl);
  const website = buildWebsiteNode(siteUrl);
  const ogImage = absUrl(siteUrl, OG_DEFAULT_IMAGE);

  const breadcrumb: Record<string, unknown> = {
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Beranda',
        ...(siteUrl ? { item: `${siteUrl}/` } : {}),
      },
    ],
  };
  if (siteUrl) breadcrumb['@id'] = `${siteUrl}/#breadcrumb`;

  const profilePage: Record<string, unknown> = {
    '@type': 'ProfilePage',
    name: HOME_META.title,
    description: HOME_META.description,
    inLanguage: SITE_LANG,
  };
  if (siteUrl) {
    profilePage['@id'] = `${siteUrl}/#webpage`;
    profilePage.url = `${siteUrl}/`;
    profilePage.isPartOf = { '@id': `${siteUrl}/#website` };
    profilePage.about = { '@id': `${siteUrl}/#person` };
    profilePage.mainEntity = { '@id': `${siteUrl}/#person` };
    profilePage.breadcrumb = { '@id': `${siteUrl}/#breadcrumb` };
    if (ogImage) {
      profilePage.primaryImageOfPage = {
        '@type': 'ImageObject',
        url: ogImage,
        width: OG_DEFAULT_IMAGE_WIDTH,
        height: OG_DEFAULT_IMAGE_HEIGHT,
      };
    }
    profilePage.hasPart = allWorks.map(p => ({
      '@type': 'CreativeWork',
      '@id': `${siteUrl}${projectPath(p)}#work`,
      name: p.title,
      url: `${siteUrl}${projectPath(p)}`,
    }));
  } else {
    profilePage.mainEntity = person;
  }

  return {
    '@context': 'https://schema.org',
    '@graph': [website, person, profilePage, breadcrumb],
  };
}

export function projectJsonLd(project: Project, siteUrl: string | null) {
  const route = projectPath(project);
  const url = siteUrl ? `${siteUrl}${route}` : null;
  const meta = projectMeta(project);
  const image = absUrl(siteUrl, project.image || OG_DEFAULT_IMAGE);
  const person = buildPersonNode(siteUrl);
  const website = buildWebsiteNode(siteUrl);

  const work: Record<string, unknown> = {
    '@type': 'CreativeWork',
    name: project.title,
    description: meta.description,
    inLanguage: SITE_LANG,
    author: siteUrl ? { '@id': `${siteUrl}/#person` } : person,
    creator: siteUrl ? { '@id': `${siteUrl}/#person` } : person,
  };
  if (url) {
    work['@id'] = `${url}#work`;
    work.url = url;
  }
  if (siteUrl) work.isPartOf = { '@id': `${siteUrl}/#website` };
  if (image) work.image = image;
  if (isValidLink(project.repoUrl)) work.codeRepository = project.repoUrl;
  if (isValidLink(project.demoUrl)) work.sameAs = project.demoUrl;
  if (project.tags?.length) work.keywords = project.tags.join(', ');

  const breadcrumb: Record<string, unknown> = {
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Beranda',
        ...(siteUrl ? { item: `${siteUrl}/` } : {}),
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: project.title,
        ...(url ? { item: url } : {}),
      },
    ],
  };
  if (url) breadcrumb['@id'] = `${url}#breadcrumb`;

  const webPage: Record<string, unknown> = {
    '@type': 'WebPage',
    name: meta.title,
    description: meta.description,
    inLanguage: SITE_LANG,
  };
  if (url) {
    webPage['@id'] = `${url}#webpage`;
    webPage.url = url;
    if (siteUrl) webPage.isPartOf = { '@id': `${siteUrl}/#website` };
    webPage.breadcrumb = { '@id': `${url}#breadcrumb` };
    webPage.mainEntity = { '@id': `${url}#work` };
    if (image) {
      webPage.primaryImageOfPage = {
        '@type': 'ImageObject',
        url: image,
        width: meta.imageWidth ?? OG_DEFAULT_IMAGE_WIDTH,
        height: meta.imageHeight ?? OG_DEFAULT_IMAGE_HEIGHT,
      };
    }
  }

  return {
    '@context': 'https://schema.org',
    '@graph': [website, person, webPage, breadcrumb, work],
  };
}
