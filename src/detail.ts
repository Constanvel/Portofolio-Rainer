import { useEffect, useState } from 'react';
import { achievements, archive, learning, projects, slug, type Learning, type Project } from './content';
import { isFaceId, type FaceId } from './faces';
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

export type DetailOriginKind = 'cube' | 'index' | 'archive' | 'about';

/** Studi kasus yang terbuka = URL (/karya/<slug>), jadi tombol Back browser menutupnya dan memulihkan sisi kubus. */
export function useDetailRoute() {
  const [detail, setDetail] = useState(fromUrl);
  const [fromFace, setFromFace] = useState<FaceId | null>(() =>
    isFaceId(history.state?.fromFace) ? history.state.fromFace : null
  );
  const [fromOrigin, setFromOrigin] = useState<DetailOriginKind | null>(() =>
    typeof history.state?.fromOrigin === 'string' ? (history.state.fromOrigin as DetailOriginKind) : null
  );

  useEffect(() => {
    const sync = () => {
      setDetail(fromUrl());
      setFromFace(isFaceId(history.state?.fromFace) ? history.state.fromFace : null);
      setFromOrigin(
        typeof history.state?.fromOrigin === 'string' ? (history.state.fromOrigin as DetailOriginKind) : null
      );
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
    fromFace,
    fromOrigin,
    open(id: string, face: FaceId, origin: DetailOriginKind = 'cube') {
      const target = projectPath(id);
      const nextState = { detail: true, fromFace: face, fromOrigin: origin };
      if (location.pathname !== target) {
        history.pushState(nextState, '', target);
      } else {
        history.replaceState(nextState, '', target);
      }
      setFromFace(face);
      setFromOrigin(origin);
      setDetail(findBySlug(id));
    },
    close() {
      if (history.state?.detail) {
        history.back();
      } else {
        history.replaceState(null, '', '/');
        setFromFace(null);
        setFromOrigin(null);
        setDetail(null);
      }
    },
  };
}

/** Rute preview sertifikat (/sertifikat/<slug>) dengan dukungan kembali ke sisi Tentang. */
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
        history.pushState({ cert: true, certSlug: certSlug(href), fromFace: 'top' }, '', target);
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
