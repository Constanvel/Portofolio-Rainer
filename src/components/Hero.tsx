import { useEffect, useRef, useState } from 'react';
import { identity } from '../content';

function hasWebGL() {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'));
  } catch {
    return false;
  }
}

/** Ilustrasi gelombang statis: fallback tanpa WebGL / reduced motion, dan latar saat Vanta belum siap. */
function StaticWaves() {
  const rows = Array.from({ length: 14 }, (_, i) => i);
  return (
    <svg className="wave-static" viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="400" height="400" fill="#ED4928" />
      {rows.map(i => {
        const y = 60 + i * 26;
        const amp = 6 + i * 1.1;
        return (
          <path
            key={i}
            d={`M-20 ${y} C 60 ${y - amp}, 120 ${y + amp}, 200 ${y} S 340 ${y - amp}, 420 ${y}`}
            fill="none"
            stroke={i % 2 ? '#C93A1E' : '#F26A4B'}
            strokeWidth={2 + i * 0.35}
            strokeLinecap="round"
            opacity={0.55 + i * 0.03}
          />
        );
      })}
    </svg>
  );
}

function WaveCircle({ reduced }: { reduced: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const [live, setLive] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || reduced || !hasWebGL()) return;
    let effect: { destroy: () => void } | null = null;
    let cancelled = false;

    const start = async () => {
      // Muat setelah hero terlihat dan browser sempat menggambar konten.
      const [THREE, { default: WAVES }] = await Promise.all([import('three'), import('vanta/src/vanta.waves.js')]);
      if (cancelled || !ref.current) return;
      effect = WAVES({
        el: ref.current,
        THREE,
        mouseControls: false,
        touchControls: false,
        gyroControls: false,
        minHeight: 200,
        minWidth: 200,
        scale: 1,
        scaleMobile: 1,
        color: 0xd8401f,
        shininess: 14,
        waveHeight: 14,
        waveSpeed: 0.35,
        zoom: 0.9,
      });
      setLive(true);
    };

    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      io.disconnect();
      const idle = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 200));
      idle(() => void start().catch(() => setLive(false)));
    });
    io.observe(el);

    return () => {
      cancelled = true;
      io.disconnect();
      effect?.destroy();
      setLive(false);
    };
  }, [reduced]);

  return (
    <div className="hero__circle" data-live={live || undefined}>
      <StaticWaves />
      <div ref={ref} className="hero__vanta" aria-hidden="true" />
    </div>
  );
}

/** Ukuran nama maksimum agar kata terpanjangnya muat di kolom: nama panjang membungkus per kata, tak pernah terpotong. */
function useFitName() {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ctx = document.createElement('canvas').getContext('2d')!;
    const fit = () => {
      const style = getComputedStyle(el);
      ctx.font = `400 100px ${style.fontFamily}`;
      const spacing = -0.035 * 100; // letter-spacing -0.035em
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

export default function Hero({ reduced }: { reduced: boolean }) {
  const nameRef = useFitName();
  return (
    <section className="hero" aria-labelledby="hero-name">
      <div className="hero__text">
        <h1 id="hero-name" ref={nameRef} className="hero__name">
          {identity.name}
        </h1>
        <p className="hero__role">
          {identity.role} <span aria-hidden="true">—</span> {identity.studio}
        </p>
        <p className="hero__intro">{identity.intro}</p>
        <a className="cta" href="#karya">
          Lihat karya <span aria-hidden="true">↓</span>
        </a>
      </div>
      <div className="hero__visual">
        <WaveCircle reduced={reduced} />
      </div>
    </section>
  );
}
