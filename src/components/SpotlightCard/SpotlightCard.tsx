// Adaptasi React Bits Spotlight Card (https://reactbits.dev/components/spotlight-card), TS + CSS zero-dependency.
// Pelacakan pointer hanya aktif di desktop pointer halus tanpa reduced motion; keyboard didukung via :focus-within.
import { useEffect, useRef, type CSSProperties, type HTMLAttributes, type ReactNode } from 'react';
import { useMediaQuery, useReducedMotion } from '../../motion';
import './SpotlightCard.css';

export interface SpotlightCardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  spotlightColor?: string;
  borderColor?: string;
  proximity?: number;
  smoothing?: number;
  borderGlow?: number;
}

export default function SpotlightCard({
  children,
  className = '',
  style,
  spotlightColor = 'rgba(182, 216, 193, 0.13)',
  borderColor = 'rgba(182, 216, 193, 0.44)',
  proximity = 64,
  smoothing = 0.25,
  borderGlow = 0.45,
  ...rest
}: SpotlightCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const finePointer = useMediaQuery('(hover: hover) and (pointer: fine)');
  const interactive = finePointer && !reduced;

  useEffect(() => {
    const el = cardRef.current;
    if (!el || !interactive) return;

    let rafId = 0;
    let active = false;
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let targetOpacity = 0;
    let currentOpacity = 0;

    const tick = () => {
      const lerp = 1 - Math.min(Math.max(smoothing, 0.05), 0.92);
      currentX += (targetX - currentX) * lerp;
      currentY += (targetY - currentY) * lerp;
      currentOpacity += (targetOpacity - currentOpacity) * lerp;

      el.style.setProperty('--spot-x', `${currentX.toFixed(1)}px`);
      el.style.setProperty('--spot-y', `${currentY.toFixed(1)}px`);
      el.style.setProperty('--spot-opacity', currentOpacity.toFixed(3));

      const settled =
        Math.abs(targetX - currentX) < 0.4 &&
        Math.abs(targetY - currentY) < 0.4 &&
        Math.abs(targetOpacity - currentOpacity) < 0.008;

      if (!settled || active) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };

    const ensureLoop = () => {
      if (!rafId) rafId = requestAnimationFrame(tick);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const rect = el.getBoundingClientRect();
      const inside =
        e.clientX >= rect.left - proximity &&
        e.clientX <= rect.right + proximity &&
        e.clientY >= rect.top - proximity &&
        e.clientY <= rect.bottom + proximity;

      if (inside) {
        const nextX = e.clientX - rect.left;
        const nextY = e.clientY - rect.top;
        if (!active && currentOpacity < 0.02) {
          currentX = nextX;
          currentY = nextY;
        }
        targetX = nextX;
        targetY = nextY;
        targetOpacity = 1;
        active = true;
        ensureLoop();
      } else if (active) {
        targetOpacity = 0;
        active = false;
        ensureLoop();
      }
    };

    const onLeave = () => {
      if (!active) return;
      targetOpacity = 0;
      active = false;
      ensureLoop();
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);

    return () => {
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [interactive, proximity, smoothing]);

  return (
    <div
      ref={cardRef}
      className={`spotlight-card ${className}`.trim()}
      style={
        {
          '--spotlight-color': spotlightColor,
          '--spotlight-border': borderColor,
          '--spotlight-border-strength': borderGlow,
          ...style,
        } as CSSProperties
      }
      {...rest}
    >
      <span className="spotlight-card__glow" aria-hidden="true" />
      <span className="spotlight-card__edge" aria-hidden="true" />
      <div className="spotlight-card__content">{children}</div>
    </div>
  );
}
