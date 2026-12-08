import { useEffect, useState } from 'react';

export function useMediaQuery(query: string) {
  const [matches, setMatches] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia(query).matches : false
  );
  useEffect(() => {
    const mq = window.matchMedia(query);
    const update = () => setMatches(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, [query]);
  return matches;
}

export const useReducedMotion = () => useMediaQuery('(prefers-reduced-motion: reduce)');

export const clamp01 = (v: number) => (v <= 0 ? 0 : v >= 1 ? 1 : v);

export function smoothstep(edge0: number, edge1: number, x: number) {
  if (edge1 <= edge0) return x >= edge1 ? 1 : 0;
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

/**
 * Tautan #anchor dengan native vertical scroll (tanpa scroll hijacking).
 * Menghormati scroll-margin-top, prefers-reduced-motion, dan memindahkan fokus ke tujuan.
 */
export function useAnchorLinks(reduced: boolean) {
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
        return;
      }
      const link = (event.target as HTMLElement).closest?.('a[href^="#"]');
      if (!link) return;
      const href = link.getAttribute('href') || '';
      if (href.startsWith('#karya/')) return;
      const id = href.slice(1);
      if (!id || id === 'top') {
        event.preventDefault();
        window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
        const main = document.getElementById('panel');
        main?.focus({ preventScroll: true });
        history.replaceState(null, '', location.pathname);
        return;
      }
      const target = document.getElementById(id);
      if (!target) return;
      event.preventDefault();
      target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
      target.focus({ preventScroll: true });
      history.replaceState(null, '', `#${id}`);
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, [reduced]);
}

/** Melacak section aktif untuk indikator navigasi atas tanpa mengganggu native scroll. */
export function useActiveSection(ids: readonly string[]) {
  const [activeId, setActiveId] = useState<string>('');

  useEffect(() => {
    let raf = 0;

    const update = () => {
      raf = 0;
      const scrollY = window.scrollY;
      const threshold = scrollY + window.innerHeight * 0.34;
      let current = '';

      for (const id of ids) {
        const el = document.getElementById(id);
        if (!el) continue;
        const top = el.getBoundingClientRect().top + scrollY;
        if (top <= threshold) current = id;
      }

      if (window.innerHeight + scrollY >= document.documentElement.scrollHeight - 24) {
        current = ids[ids.length - 1] ?? current;
      }

      setActiveId(prev => (prev === current ? prev : current));
    };

    const schedule = () => {
      if (!raf) raf = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, [ids]);

  return activeId;
}
