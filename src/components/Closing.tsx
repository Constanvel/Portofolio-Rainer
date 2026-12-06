import { useLayoutEffect, useRef } from 'react';
import VariableProximity from './VariableProximity/VariableProximity';
import { useMediaQuery } from '../motion';

const FROM = "'wght' 460";
const TO = "'wght' 680";
const LABEL = 'Mari berbincang.';

/**
 * Penutup dengan React Bits Variable Proximity: bobot naik saat pointer mendekat.
 * Lebar tiap huruf dikunci pada bobot terberat sehingga layout tidak bergeser.
 * Layar sentuh & reduced motion mendapat teks statis.
 */
export default function Closing({ id }: { id?: string }) {
  const container = useRef<HTMLSpanElement>(null);
  const reduced = useMediaQuery('(prefers-reduced-motion: reduce)');
  const hover = useMediaQuery('(hover: hover) and (pointer: fine)');
  const live = hover && !reduced;

  useLayoutEffect(() => {
    const root = container.current;
    if (!live || !root) return;
    const lock = () => {
      const letters = root.querySelectorAll<HTMLElement>('[data-word] > span[aria-hidden]');
      letters.forEach(l => {
        l.style.width = '';
        const saved = l.style.fontVariationSettings;
        l.style.fontVariationSettings = TO;
        const w = l.getBoundingClientRect().width;
        l.style.fontVariationSettings = saved;
        l.style.width = `${w}px`;
        l.style.textAlign = 'center';
      });
    };
    document.fonts.ready.then(lock);
    window.addEventListener('resize', lock);
    return () => window.removeEventListener('resize', lock);
  }, [live]);

  const text = live ? (
    <span ref={container}>
      <VariableProximity
        label={LABEL}
        fromFontVariationSettings={FROM}
        toFontVariationSettings={TO}
        containerRef={container}
        radius={140}
        falloff="gaussian"
        smoothing={0.25}
      />
    </span>
  ) : (
    LABEL
  );

  return (
    <h2 id={id} className="closing" aria-label={live ? LABEL : undefined}>
      {text}
    </h2>
  );
}
