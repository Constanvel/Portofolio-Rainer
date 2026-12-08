import { useEffect, useState } from 'react';
import { achievements, archive, learning, projects, slug, type Learning, type Project } from './content';
import { certPath, certSlug, projectPath } from './seo';

const PATH_PREFIX = '/karya/';
const HASH_PREFIX = '#karya/';
const CERT_PREFIX = '/sertifikat/';
const ALL_WORKS = [...projects, ...archive];
const ALL_CERTS = [...learning, ...achievements].filter(
  (item): item is Learning & { cert: NonNullable<Learning['cert']> } => Boolean(item.cert)
);

const findBySlug = (id: string): Project | null => ALL_WORKS.find(p => slug(p) === id) ?? null;

const fromUrl = (): Project | null => {
  const cleanPath = location.pathname.replace(/\/+$/, '');
  if (cleanPath.startsWith(PATH_PREFIX)) {
    return findBySlug(cleanPath.slice(PATH_PREFIX.length));
  }
  if (location.hash.startsWith(HASH_PREFIX)) {
    return findBySlug(location.hash.slice(HASH_PREFIX.length));
  }
  return null;
};

export interface CertRouteState {
  active: boolean;
  slug: string | null;
  item: (Learning & { cert: NonNullable<Learning['cert']> }) | null;
}

const certFromUrl = (): CertRouteState => {
  const cleanPath = location.pathname.replace(/\/+$/, '');
  if (!cleanPath.startsWith(CERT_PREFIX)) {
    return { active: false, slug: null, item: null };
  }
  const id = cleanPath.slice(CERT_PREFIX.length);
  const item = ALL_CERTS.find(c => certSlug(c.cert.href) === id) ?? null;
  return { active: true, slug: id || null, item };
};

export type ReturnSection = 'hero' | 'karya' | 'tentang';

const readSection = (): ReturnSection | null => {
  const value = history.state?.fromSection;
  return value === 'hero' || value === 'karya' || value === 'tentang' ? value : null;
};

/** Studi kasus yang terbuka = URL (/karya/<slug>), jadi tombol Back browser menutupnya dan tautan langsung bekerja. */
export function useDetailRoute() {
  const [detail, setDetail] = useState(fromUrl);
  const [fromSection, setFromSection] = useState<ReturnSection | null>(readSection);

  useEffect(() => {
    const sync = () => {
      setDetail(fromUrl());
      setFromSection(readSection());
    };
    window.addEventListener('popstate', sync);
    window.addEventListener('hashchange', sync);
    return () => {
      window.removeEventListener('popstate', sync);
      window.removeEventListener('hashchange', sync);
    };
  }, []);

  return {
    detail,
    fromSection,
    open(id: string, section: ReturnSection = 'karya') {
      const target = projectPath(id);
      if (location.pathname !== target) {
        history.pushState({ detail: true, fromSection: section }, '', target);
      }
      setFromSection(section);
      setDetail(findBySlug(id));
    },
    close() {
      if (history.state?.detail) history.back();
      else {
        history.replaceState(null, '', '/');
        setFromSection(null);
        setDetail(null);
      }
    },
  };
}

/** Rute preview sertifikat (/sertifikat/<slug>) dengan dukungan kembali ke posisi scroll dan fokus Tentang. */
export function useCertRoute() {
  const [cert, setCert] = useState<CertRouteState>(certFromUrl);
  useEffect(() => {
    const sync = () => setCert(certFromUrl());
    window.addEventListener('popstate', sync);
    return () => window.removeEventListener('popstate', sync);
  }, []);
  return {
    ...cert,
    open(href: string) {
      const target = certPath(href);
      if (location.pathname !== target) {
        history.pushState({ cert: true, certSlug: certSlug(href) }, '', target);
      }
      setCert(certFromUrl());
    },
    close() {
      if (history.state?.cert) {
        history.back();
      } else {
        history.replaceState(null, '', '/');
        setCert({ active: false, slug: null, item: null });
      }
    },
  };
}
