import { useEffect, useState } from 'react';
import type Lenis from 'lenis';

export let lenis: Lenis | null = null;

export function useMediaQuery(query: string) {
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches);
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

/**
 * Lenis hanya dimuat secara dinamis bila diaktifkan (tidak membebani bundle awal).
 */
export function useSmoothScroll(enabled: boolean) {
  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    let instance: Lenis | null = null;
    Promise.all([import('lenis'), import('lenis/dist/lenis.css')]).then(([{ default: LenisCtor }]) => {
      if (cancelled) return;
      instance = new LenisCtor({ autoRaf: true, lerp: 0.14, wheelMultiplier: 1 });
      lenis = instance;
    });
    return () => {
      cancelled = true;
      instance?.destroy();
      lenis = null;
    };
  }, [enabled]);
}

/** Tautan #anchor: gulir ke judul section (scroll-margin-top dihormati Lenis & native), lalu pindahkan fokus. */
export function useAnchorLinks(reduced: boolean) {
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey) return;
      const link = (event.target as HTMLElement).closest?.('a[href^="#"]');
      if (!link) return;
      const id = link.getAttribute('href')!.slice(1);
      const target = id ? document.getElementById(id) : document.body;
      if (!target) return;
      event.preventDefault();
      if (lenis) lenis.scrollTo(id ? target : 0);
      else if (id) target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
      else window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
      if (id) target.focus({ preventScroll: true });
      history.replaceState(null, '', id ? `#${id}` : location.pathname);
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, [reduced]);
}
