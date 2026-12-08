// Adaptasi React Bits Fade Content dengan fail-safe visibility:
// konten selalu terlihat penuh bila animasi gagal dimuat, gulir terlalu cepat, atau prefers-reduced-motion aktif.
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
  duration = 400,
  delay = 0,
  distance = 10,
  threshold = 0.04,
  once = true,
  reduced: reducedProp,
}: FadeContentProps) {
  const prefersReduced = useReducedMotion();
  const reduced = reducedProp ?? prefersReduced;
  const ref = useRef<HTMLDivElement>(null);
  const [armed, setArmed] = useState(false);
  const [shown, setShown] = useState(true);

  useEffect(() => {
    if (reduced || typeof IntersectionObserver === 'undefined') {
      setArmed(false);
      setShown(true);
      return;
    }
    const el = ref.current;
    if (!el) return;

    const rect = el.getBoundingClientRect();
    // Jika sudah terlihat atau sudah terlewati di atas viewport, langsung tampil tanpa berkedip.
    if (rect.top < window.innerHeight * 0.96) {
      setArmed(false);
      setShown(true);
      return;
    }

    setArmed(true);
    setShown(false);

    let revealed = false;
    const reveal = () => {
      if (revealed) return;
      revealed = true;
      setShown(true);
      if (once) {
        io.disconnect();
        window.removeEventListener('scroll', revealIfPast);
        window.removeEventListener('hashchange', revealIfPast);
      }
    };

    const revealIfPast = () => {
      if (el.getBoundingClientRect().top < window.innerHeight * 1.05) {
        reveal();
      }
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting || entry.boundingClientRect.top < window.innerHeight) {
          reveal();
        } else if (!once) {
          revealed = false;
          setShown(false);
        }
      },
      { threshold, rootMargin: '180px 0px 40px 0px' }
    );
    io.observe(el);
    window.addEventListener('scroll', revealIfPast, { passive: true });
    window.addEventListener('hashchange', revealIfPast);
    return () => {
      io.disconnect();
      window.removeEventListener('scroll', revealIfPast);
      window.removeEventListener('hashchange', revealIfPast);
    };
  }, [reduced, threshold, once]);

  return (
    <div
      ref={ref}
      className={`fade-content ${className}`.trim()}
      data-armed={armed ? '' : undefined}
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
