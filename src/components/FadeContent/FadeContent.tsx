// Adaptasi React Bits Fade Content (https://reactbits.dev/animations/fade-content), zero-dependency IntersectionObserver + CSS.
// Kompatibel penuh dengan Lenis & Stepper; langsung tampil penuh bila prefers-reduced-motion aktif.
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { useReducedMotion } from '../../motion';
import './FadeContent.css';

export interface FadeContentProps {
  children: ReactNode;
  className?: string;
  duration?: number;
  delay?: number;
  distance?: number;
  threshold?: number;
  once?: boolean;
  reduced?: boolean;
}

export default function FadeContent({
  children,
  className = '',
  duration = 380,
  delay = 0,
  distance = 10,
  threshold = 0.08,
  once = true,
  reduced: reducedProp,
}: FadeContentProps) {
  const prefersReduced = useReducedMotion();
  const reduced = reducedProp ?? prefersReduced;
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(() => reduced || typeof IntersectionObserver === 'undefined');

  useEffect(() => {
    if (reduced) {
      setShown(true);
      return;
    }
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setShown(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          if (once) io.disconnect();
        } else if (!once) {
          setShown(false);
        }
      },
      { threshold, rootMargin: '0px 0px -24px 0px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [reduced, threshold, once]);

  return (
    <div
      ref={ref}
      className={`fade-content ${className}`.trim()}
      data-visible={shown ? '' : undefined}
      style={
        {
          '--fade-duration': `${duration}ms`,
          '--fade-delay': `${delay}ms`,
          '--fade-distance': `${distance}px`,
        } as CSSProperties
      }
    >
      {children}
    </div>
  );
}
