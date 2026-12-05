import { useEffect, useState } from 'react';
import { archive, projects, slug, type Project } from './content';
import { projectPath } from './seo';

const PATH_PREFIX = '/karya/';
const HASH_PREFIX = '#karya/';
const ALL_WORKS = [...projects, ...archive];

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

/** Studi kasus yang terbuka = URL (/karya/<slug>), jadi tombol Back browser menutupnya dan tautan langsung bekerja. */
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
        history.pushState({ detail: true }, '', target);
      }
      setDetail(findBySlug(id));
    },
    close() {
      if (history.state?.detail) history.back();
      else history.replaceState(null, '', '/');
      setDetail(null);
    },
  };
}
