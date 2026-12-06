import { useEffect, useRef, useState } from 'react';

function hasWebGL() {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'));
  } catch {
    return false;
  }
}

/**
 * Latar Vanta FOG (desktop-only, non-reduced-motion) dengan palet obsidian-plum + celadon.
 * Mobile, perangkat tanpa WebGL, dan prefers-reduced-motion langsung memakai gradien statis + kisi presisi.
 */
export function FogField({ reduced, desktop }: { reduced: boolean; desktop: boolean }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const vantaRef = useRef<HTMLDivElement>(null);
  const [live, setLive] = useState(false);

  useEffect(() => {
    const host = hostRef.current;
    const el = vantaRef.current;
    if (!host || !el || reduced || !desktop || !hasWebGL()) {
      setLive(false);
      return;
    }

    let effect: { destroy: () => void } | null = null;
    let cancelled = false;

    const start = async () => {
      const [THREE, { default: FOG }] = await Promise.all([
        import('three'),
        import('vanta/src/vanta.fog.js'),
      ]);
      if (cancelled || !vantaRef.current) return;
      effect = FOG({
        el: vantaRef.current,
        THREE,
        mouseControls: false,
        touchControls: false,
        gyroControls: false,
        minHeight: 160,
        minWidth: 200,
        scale: 1,
        scaleMobile: 1,
        baseColor: 0x120e16,
        lowlightColor: 0x1d1622,
        midtoneColor: 0x312440,
        highlightColor: 0x86b298,
        blurFactor: 0.72,
        speed: 0.45,
        zoom: 0.85,
      });
      setLive(true);
    };

    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      io.disconnect();
      const idle = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 180));
      idle(() => void start().catch(() => setLive(false)));
    });
    io.observe(host);

    return () => {
      cancelled = true;
      io.disconnect();
      effect?.destroy();
      setLive(false);
    };
  }, [reduced, desktop]);

  return (
    <div ref={hostRef} className="fog" data-live={live || undefined} aria-hidden="true">
      <div className="fog__static" />
      <div ref={vantaRef} className="fog__vanta" />
      <div className="fog__grid" />
    </div>
  );
}

/** Ukuran nama maksimum agar kata terpanjangnya muat di kolom: nama panjang membungkus per kata, tak pernah terpotong. */
export function useFitName() {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ctx = document.createElement('canvas').getContext('2d')!;
    const fit = () => {
      const style = getComputedStyle(el);
      ctx.font = `${style.fontWeight} 100px ${style.fontFamily}`;
      const spacing = (parseFloat(style.letterSpacing) / parseFloat(style.fontSize)) * 100 || 0;
      const widest = Math.max(
        ...(el.textContent || '').split(/\s+/).map(w => ctx.measureText(w).width + spacing * w.length)
      );
      const width = el.parentElement!.clientWidth;
      el.style.setProperty('--fit', `${Math.floor((width / widest) * 100 * 0.97)}px`);
    };
    const ro = new ResizeObserver(fit);
    ro.observe(el.parentElement!);
    document.fonts.ready.then(fit);
    return () => ro.disconnect();
  }, []);
  return ref;
}
