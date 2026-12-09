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
 * Lenis smooth scroll global (single instance, dimuat lazy saat idle atau interaksi pertama).
 * - lerp: 0.09 (fluid namun tetap responsif dan terkendali)
 * - smoothWheel: true, wheelMultiplier: 1
 * - syncTouch: false (pertahankan native touch scrolling di mobile/tablet)
 * - anchors: true, infinite: false, autoRaf: true (demand-driven rAF internal Lenis)
 */
export function useSmoothScroll(enabled: boolean) {
  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    let mounted = false;
    let instance: Lenis | null = null;
    let timerId = 0;
    let idleId = 0;

    const cleanupTriggers = () => {
      window.removeEventListener('wheel', mount);
      window.removeEventListener('pointerdown', mount);
      window.removeEventListener('keydown', mount);
      if (timerId) window.clearTimeout(timerId);
      if (idleId && typeof window.cancelIdleCallback === 'function') {
        window.cancelIdleCallback(idleId);
      }
    };

    const mount = () => {
      if (mounted || cancelled) return;
      mounted = true;
      cleanupTriggers();
      import('lenis').then(({ default: LenisCtor }) => {
        if (cancelled) return;
        instance = new LenisCtor({
          autoRaf: true,
          lerp: 0.09,
          smoothWheel: true,
          wheelMultiplier: 1,
          syncTouch: false,
          anchors: true,
          infinite: false,
          stopInertiaOnNavigate: true,
        });
        lenis = instance;
      });
    };

    window.addEventListener('wheel', mount, { passive: true, once: true });
    window.addEventListener('pointerdown', mount, { passive: true, once: true });
    window.addEventListener('keydown', mount, { passive: true, once: true });

    if (typeof window.requestIdleCallback === 'function') {
      idleId = window.requestIdleCallback(mount, { timeout: 1400 });
    } else {
      timerId = window.setTimeout(mount, 900);
    }

    return () => {
      cancelled = true;
      cleanupTriggers();
      instance?.destroy();
      lenis = null;
    };
  }, [enabled]);
}

/** Tautan #anchor: sinkronkan fokus & URL hash; fallback native bila Lenis belum/tidak aktif. */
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
      if (lenis) {
        // Lenis dengan anchors:true sudah menangani <a href="#id">; untuk "#" kosong, scroll ke atas
        if (!id) lenis.scrollTo(0, { immediate: reduced });
      } else if (id) {
        target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
      } else {
        window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
      }
      if (id) target.focus({ preventScroll: true });
      history.replaceState(null, '', id ? `#${id}` : location.pathname);
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, [reduced]);
}
