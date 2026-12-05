import { useEffect, useRef, useState } from 'react';

function hasWebGL() {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'));
  } catch {
    return false;
  }
}

/** Gelombang statis: fallback tanpa WebGL / reduced motion, dan latar selama Vanta dimuat. */
function StaticWaves() {
  const ridges = Array.from({ length: 9 }, (_, i) => i);
  return (
    <svg className="wave-static" viewBox="0 0 1200 400" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="ridge" x1="0" x2="1">
          <stop offset="0" stopColor="#B6D8C1" stopOpacity="0" />
          <stop offset="0.55" stopColor="#B6D8C1" stopOpacity="0.55" />
          <stop offset="1" stopColor="#F0F2ED" stopOpacity="0.25" />
        </linearGradient>
      </defs>
      {ridges.map(i => {
        const y = 90 + i * 34;
        const a = 26 + i * 4;
        return (
          <g key={i}>
            <path
              d={`M0 ${y + 30} C 220 ${y - a}, 420 ${y + a}, 640 ${y} S 1000 ${y - a}, 1200 ${y + 10} V 400 H 0 Z`}
              fill="#151a18"
              opacity={0.35}
            />
            <path
              d={`M0 ${y + 30} C 220 ${y - a}, 420 ${y + a}, 640 ${y} S 1000 ${y - a}, 1200 ${y + 10}`}
              fill="none"
              stroke="url(#ridge)"
              strokeWidth={1.1 + i * 0.12}
              opacity={0.35 + i * 0.06}
            />
          </g>
        );
      })}
    </svg>
  );
}

type VantaEffect = {
  destroy: () => void;
  scene?: { children: Array<{ type?: string; intensity?: number; color?: { set: (c: number) => void }; position?: { set: (x: number, y: number, z: number) => void } }> };
  t: number;
  onUpdate: () => void;
  camera: { lookAt: (v: unknown) => void };
  cameraTarget: unknown;
  gg: number[][];
  ww: number;
  hh: number;
  plane: {
    geometry: {
      attributes: { position: { array: Float32Array; needsUpdate: boolean } };
      computeVertexNormals: () => void;
      setIndex: (index: number[]) => void;
    };
    material: { flatShading: boolean; needsUpdate: boolean; specular?: { set: (c: number) => void } };
  };
};

/** Pengganti onUpdate WAVES: lipatan sinus organik yang halus, tanpa cross-chop acak per titik. */
function smoothFolds(effect: VantaEffect, height: number, speed: number) {
  const geo = effect.plane.geometry;
  // WAVES memilih diagonal acak dengan winding tak konsisten, sehingga normal halus saling meniadakan.
  // Susun ulang index dengan winding seragam agar shading benar-benar mulus.
  const { gg, ww, hh } = effect;
  const index: number[] = [];
  for (let i = 1; i <= ww; i++) {
    for (let j = 1; j <= hh; j++) {
      const a = gg[i - 1][j - 1], b = gg[i][j - 1], c = gg[i - 1][j], d = gg[i][j];
      index.push(a, b, d, a, d, c);
    }
  }
  geo.setIndex(index);
  const pos = geo.attributes.position.array;
  effect.onUpdate = () => {
    effect.camera.lookAt(effect.cameraTarget);
    const t = effect.t * 0.02 * speed;
    for (let i = 0; i < pos.length; i += 3) {
      const x = pos[i];
      const z = pos[i + 2];
      const bend = 1.4 * Math.sin(x * 0.006 + z * 0.009 + t * 0.3);
      const d = Math.sin(t - x * 0.026 + z * 0.012 + bend);
      pos[i + 1] = -10 + ((d + 1) ** 2 / 4) * height;
    }
    geo.computeVertexNormals();
    geo.attributes.position.needsUpdate = true;
  };
}

export function WaveField({ reduced }: { reduced: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const [live, setLive] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || reduced || !hasWebGL()) return;
    let effect: VantaEffect | null = null;
    let cancelled = false;

    const start = async () => {
      const [THREE, { default: WAVES }] = await Promise.all([import('three'), import('vanta/src/vanta.waves.js')]);
      if (cancelled || !ref.current) return;
      effect = WAVES({
        el: ref.current,
        THREE,
        mouseControls: false,
        touchControls: false,
        gyroControls: false,
        minHeight: 120,
        minWidth: 200,
        scale: 1,
        scaleMobile: 1,
        backgroundColor: 0x101413,
        backgroundAlpha: 0,
        color: 0x26302c,
        shininess: 60,
        waveHeight: 30,
        waveSpeed: 0.28,
        zoom: 0.78,
      }) as VantaEffect;
      // Material gelap yang hanya tertangkap cahaya di punggung gelombang:
      // cahaya ambien rendah, cahaya titik celadon, dan shading halus.
      for (const light of effect.scene?.children ?? []) {
        if (light.type === 'AmbientLight') light.intensity = 0.55;
        if (light.type === 'PointLight') {
          light.intensity = 0.85;
          light.color?.set(0xd2e6d8);
          light.position?.set(-160, 320, -60);
        }
      }
      smoothFolds(effect, 44, 0.9);
      effect.plane.material.flatShading = false;
      effect.plane.material.specular?.set(0x4f6358);
      effect.plane.material.needsUpdate = true;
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
    <div className="wave" data-live={live || undefined} aria-hidden="true">
      <StaticWaves />
      <div ref={ref} className="wave__vanta" />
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
