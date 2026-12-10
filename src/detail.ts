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

const normalizePath = (p: string) => (p.length > 1 ? p.replace(/\/+$/, '') : p);

export const isNotFoundPath = (): boolean => {
  const cleanPath = normalizePath(location.pathname);
  if (cleanPath === '/' || cleanPath === '/index.html') return false;
  if (cleanPath.startsWith(PATH_PREFIX)) {
    return !findBySlug(cleanPath.slice(PATH_PREFIX.length));
  }
  if (cleanPath.startsWith(CERT_PREFIX)) {
    const id = cleanPath.slice(CERT_PREFIX.length);
    return !ALL_CERTS.some(c => certSlug(c.cert.href) === id);
  }
  return true;
};

const fromUrl = (): Project | null => {
  const cleanPath = normalizePath(location.pathname);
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
  const cleanPath = normalizePath(location.pathname);
  if (!cleanPath.startsWith(CERT_PREFIX)) {
    return { active: false, slug: null, item: null };
  }
  const id = cleanPath.slice(CERT_PREFIX.length);
  const item = ALL_CERTS.find(c => certSlug(c.cert.href) === id) ?? null;
  return { active: true, slug: id || null, item };
};

export function useNotFoundRoute() {
  const [notFound, setNotFound] = useState(isNotFoundPath);
  useEffect(() => {
    const sync = () => setNotFound(isNotFoundPath());
    window.addEventListener('popstate', sync);
    return () => window.removeEventListener('popstate', sync);
  }, []);
  return notFound;
}

/** Rute studi kasus (/karya/<slug>): mendukung URL langsung, reload, dan tombol Kembali browser. */
export function useDetailRoute() {
  const [detail, setDetail] = useState(fromUrl);

  useEffect(() => {
    const sync = () => setDetail(fromUrl());
    window.addEventListener('popstate', sync);
    window.addEventListener('hashchange', sync);
    return () => {
      window.removeEventListener('popstate', sync);
      window.removeEventListener('hashchange', sync);
    };
  }, []);

  return {
    detail,
    open(id: string) {
      const target = projectPath(id);
      if (location.pathname !== target) {
        history.pushState({ detail: true, slug: id }, '', target);
      } else {
        history.replaceState({ detail: true, slug: id }, '', target);
      }
      setDetail(findBySlug(id));
    },
    close() {
      if (history.state?.detail) {
        history.back();
      } else {
        history.replaceState(null, '', '/');
        setDetail(null);
      }
    },
  };
}

/** Rute preview sertifikat (/sertifikat/<slug>) dengan dukungan kembali ke bagian Tentang. */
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
