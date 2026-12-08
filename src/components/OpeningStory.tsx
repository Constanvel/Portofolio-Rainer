import { useEffect, useRef, useState } from 'react';
import ExternalIcon from './ExternalIcon';
import { identity, isValidLink, slug, type Project } from '../content';
import { clamp01, smoothstep, useMediaQuery } from '../motion';
import { projectPath } from '../seo';

interface OpeningStoryProps {
  project: Project;
  src: string;
  reduced: boolean;
  onOpen: (project: Project, trigger?: HTMLElement | null, section?: 'hero' | 'karya') => void;
}

const TOUR_NOTES = [
  {
    step: '01',
    title: 'Label gedung disederhanakan di layar HP',
    body: 'Di desktop setiap pin menampilkan label nama gedung. Di layar sempit, label disembunyikan secara default agar tidak saling menumpuk, sementara 12 hotspot pin tetap bisa diketuk dengan target sentuh minimal 44 × 44 px untuk membuka 11 profil fasilitas.',
    cue: 'Pin gedung · target ≥ 44 px',
  },
  {
    step: '02',
    title: 'Tetap bisa dijelajah tanpa harus menyeret',
    body: 'Selain panning lewat Pointer Events dengan touch-action: pan-y pinch-zoom agar gulir halaman tetap lancar, pengunjung bisa menggeser peta lewat tombol arah kiri/kanan, slider yang tersinkron dengan posisi peta, atau keyboard (ArrowLeft, ArrowRight, Home, End).',
    cue: 'Tombol arah · Slider · Keyboard',
  },
] as const;

/**
 * Bab pembuka Hero → School Tour.
 * - Desktop (>= 1024px, tanpa reduced motion): satu visual School Tour yang terbuka melalui mask dan melebar
 *   mengikuti posisi scroll, lalu ditahan sebentar secara sticky saat dua catatan desain muncul berurutan.
 * - Mobile / Tablet / Reduced motion: alur scroll vertikal biasa dengan gambar khusus mobile dan mask reveal
 *   ringan yang tersinkron dengan posisi scroll (tetap tampil penuh bila animasi dimatikan).
 */
export default function OpeningStory({ project, src, reduced, onOpen }: OpeningStoryProps) {
  const isDesktop = useMediaQuery('(min-width: 1024px)');
  const stickyMode = isDesktop && !reduced;

  const trackRef = useRef<HTMLElement>(null);
  const mobileRevealRef = useRef<HTMLDivElement>(null);
  const [storyReady, setStoryReady] = useState(false);
  const [stage, setStage] = useState<0 | 1 | 2>(0);

  const id = slug(project);
  const study = project.caseStudy;

  // Desktop sticky choreography: 100% synced to native scroll position, zero React re-renders per pixel.
  useEffect(() => {
    const el = trackRef.current;
    if (!el || !stickyMode) {
      setStoryReady(false);
      setStage(2);
      if (el) {
        el.style.removeProperty('--p');
        el.style.removeProperty('--open');
        el.style.removeProperty('--hero-out');
        el.style.removeProperty('--note1');
        el.style.removeProperty('--note2');
      }
      return;
    }

    let raf = 0;

    const update = () => {
      raf = 0;
      const rect = el.getBoundingClientRect();
      const navH = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 64;
      const travel = Math.max(1, el.offsetHeight - (window.innerHeight - navH));
      const p = clamp01((navH - rect.top) / travel);

      const open = smoothstep(0.01, 0.36, p);
      const heroOut = smoothstep(0.0, 0.25, p);
      const note1 = smoothstep(0.32, 0.46, p);
      const note2 = smoothstep(0.58, 0.74, p);

      el.style.setProperty('--p', p.toFixed(4));
      el.style.setProperty('--open', open.toFixed(4));
      el.style.setProperty('--hero-out', heroOut.toFixed(4));
      el.style.setProperty('--note1', note1.toFixed(4));
      el.style.setProperty('--note2', note2.toFixed(4));

      const nextStage: 0 | 1 | 2 = p >= 0.58 ? 2 : p >= 0.3 ? 1 : 0;
      setStage(prev => (prev === nextStage ? prev : nextStage));
    };

    const schedule = () => {
      if (!raf) raf = window.requestAnimationFrame(update);
    };

    setStoryReady(true);
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, [stickyMode]);

  // Mobile / tablet scroll-linked mask opening for the School Tour frame (non-sticky, reversible, natural flow).
  useEffect(() => {
    const box = mobileRevealRef.current;
    if (!box) return;
    if (stickyMode || reduced) {
      box.style.removeProperty('--reveal');
      return;
    }

    let raf = 0;

    const update = () => {
      raf = 0;
      const rect = box.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      // Opens smoothly as the frame enters from the lower half toward the upper third of the viewport.
      const raw = (vh * 0.92 - rect.top) / (vh * 0.52);
      const reveal = smoothstep(0, 1, raw);
      box.style.setProperty('--reveal', reveal.toFixed(4));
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
  }, [stickyMode, reduced]);

  const handleOpenCase = (e: React.MouseEvent<HTMLAnchorElement>, section: 'hero' | 'karya') => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    onOpen(project, e.currentTarget, section);
  };

  // Saat pengguna menavigasi dengan Tab ke rail School Tour ketika masih di Hero, gulirkan ke #karya agar terlihat.
  const ensureRailVisible = () => {
    if (!stickyMode) return;
    const anchor = document.getElementById('karya');
    if (!anchor) return;
    const rect = anchor.getBoundingClientRect();
    if (rect.top > window.innerHeight * 0.25) {
      anchor.scrollIntoView({ behavior: 'auto', block: 'start' });
    }
  };

  const scrollToTourNote = (fraction: number) => {
    const el = trackRef.current;
    if (!el || !stickyMode) return;
    const navH = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 64;
    const travel = Math.max(1, el.offsetHeight - (window.innerHeight - navH));
    const top = el.getBoundingClientRect().top + window.scrollY - navH + travel * fraction;
    window.scrollTo({ top, behavior: reduced ? 'auto' : 'smooth' });
  };

  if (stickyMode) {
    return (
      <section
        ref={trackRef}
        id="top"
        className="opening opening--sticky"
        data-story-ready={storyReady || undefined}
        data-stage={stage}
        aria-label="Profil dan studi kasus School Tour"
      >
        {/* Anchor #karya berada tepat di posisi scroll saat peta terbuka penuh dan catatan pertama hadir */}
        <div id="karya" className="opening__anchor" tabIndex={-1} aria-label="Karya pilihan: School Tour" />

        <div className="opening__sticky">
          {/* Motif garis denah & koordinat peta yang ringan */}
          <div className="map-motif" aria-hidden="true">
            <svg className="map-motif__svg" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice">
              <defs>
                <pattern id="plan-grid" width="72" height="72" patternUnits="userSpaceOnUse">
                  <path d="M 72 0 L 0 0 0 72" fill="none" stroke="currentColor" strokeWidth="0.6" opacity="0.22" />
                </pattern>
              </defs>
              <rect width="1440" height="900" fill="url(#plan-grid)" />
              {/* Kontur denah isometrik tipis yang merujuk pada bentuk kampus */}
              <path
                className="map-motif__contour"
                d="M -60 660 L 420 420 L 960 470 L 1520 260"
                fill="none"
                stroke="currentColor"
                strokeWidth="1"
                strokeDasharray="6 8"
              />
              <path
                className="map-motif__contour"
                d="M 140 820 L 680 570 L 1220 620 L 1520 510"
                fill="none"
                stroke="currentColor"
                strokeWidth="0.8"
                opacity="0.65"
              />
              <circle cx="420" cy="420" r="4" fill="currentColor" opacity="0.5" />
              <circle cx="960" cy="470" r="4" fill="currentColor" opacity="0.5" />
              <circle cx="960" cy="470" r="14" fill="none" stroke="currentColor" strokeWidth="0.8" opacity="0.3" />
            </svg>
          </div>

          <div className="opening__inner">
            {/* Layer Hero kiri */}
            <div className="hero-copy" aria-hidden={stage >= 1 ? undefined : false}>
              <h1 className="hero-copy__name">{identity.name}.</h1>
              <p className="hero-copy__role">{identity.role}</p>
              <p className="hero-copy__intro">{identity.intro}</p>
              <div className="hero-copy__actions">
                <a className="cta cta--arrow" href="#karya">
                  Lihat karya <span aria-hidden="true">↓</span>
                </a>
                <a
                  className="hero-copy__link cta--arrow"
                  href={projectPath(project)}
                  onClick={e => handleOpenCase(e, 'hero')}
                >
                  Studi kasus School Tour <span aria-hidden="true">→</span>
                </a>
              </div>
              <p className="hero-copy__cue" aria-hidden="true">
                <span className="hero-copy__cue-line" />
                Gulir untuk membuka peta School Tour
              </p>
            </div>

            {/* Satu visual School Tour yang berkembang lewat mask dari Hero ke panggung utama */}
            <figure className="opening__visual">
              <div className="opening__frame">
                <img
                  className="opening__img"
                  src={src}
                  alt={project.alt || `Tampilan ${project.title}`}
                  data-project-thumb={id}
                  fetchPriority="high"
                />

                {/* Penanda fokus yang sinkron dengan catatan desain aktif */}
                <span
                  className="map-callout map-callout--pins"
                  data-active={stage === 1 || undefined}
                  aria-hidden="true"
                >
                  <span className="map-callout__dot" />
                  <span className="map-callout__tag">12 pin · target ≥ 44 px</span>
                </span>
                <span
                  className="map-callout map-callout--controls"
                  data-active={stage === 2 || undefined}
                  aria-hidden="true"
                >
                  <span className="map-callout__dot" />
                  <span className="map-callout__tag">Tombol arah · Slider · Keyboard</span>
                </span>

                {/* Perbandingan cuplikan tampilan ponsel muncul tenang saat Catatan 01 aktif */}
                {study?.mobile && (
                  <div className="opening__mobile-inset" data-active={stage === 1 || undefined} aria-hidden="true">
                    <img src={study.mobile.src} alt="" loading="eager" />
                    <span>Tampilan HP · tanpa label menumpuk</span>
                  </div>
                )}
              </div>

              <figcaption className="opening__caption">
                <span>School Tour · {project.shortTitle || project.title}</span>
                <span className="opening__caption-meta">
                  {stage === 0
                    ? 'Peta kampus interaktif'
                    : stage === 1
                      ? '01 / Penyederhanaan label di HP'
                      : '02 / Navigasi pin, tombol arah & slider'}
                </span>
              </figcaption>
            </figure>

            {/* Rel catatan desain School Tour (muncul berurutan saat peta ditahan) */}
            <aside className="tour-rail" aria-labelledby="tour-heading" onFocus={ensureRailVisible}>
              <div className="tour-rail__head">
                <p className="chapter-code">01 / School Tour</p>
                <h2 id="tour-heading" className="tour-rail__title">
                  {project.title}
                </h2>
                <p className="tour-rail__contrib">{project.contribution}</p>
              </div>

              <ol className="tour-notes">
                {TOUR_NOTES.map((note, idx) => {
                  const isNoteActive = (idx === 0 && stage === 1) || (idx === 1 && stage === 2);
                  return (
                    <li
                      key={note.step}
                      className={`tour-note tour-note--${idx + 1}`}
                      data-active={isNoteActive || undefined}
                    >
                      <button
                        type="button"
                        className="tour-note__jump"
                        onClick={() => scrollToTourNote(idx === 0 ? 0.44 : 0.78)}
                        aria-current={isNoteActive ? 'step' : undefined}
                      >
                        <span className="tour-note__num">{note.step}</span>
                        <span className="tour-note__heading">{note.title}</span>
                      </button>
                      <p className="tour-note__body">{note.body}</p>
                    </li>
                  );
                })}
              </ol>

              <div className="tour-rail__actions">
                <a
                  href={projectPath(project)}
                  data-project-cta={id}
                  className="cta cta--small cta--arrow"
                  onClick={e => handleOpenCase(e, 'karya')}
                >
                  Buka studi kasus <span aria-hidden="true">→</span>
                  <span className="sr-only"> {project.title}</span>
                </a>
                {isValidLink(project.demoUrl) && (
                  <a className="text-link" href={project.demoUrl} target="_blank" rel="noopener noreferrer">
                    Lihat demo <ExternalIcon />
                    <span className="sr-only"> {project.title} (tab baru)</span>
                  </a>
                )}
              </div>
            </aside>
          </div>
        </div>
      </section>
    );
  }

  // Mobile (< 1024px) & prefers-reduced-motion: alur scroll vertikal biasa yang bebas hambatan.
  return (
    <div id="top" className="opening opening--flow">
      <section className="hero-flow" aria-label="Perkenalan Rainer">
        <div className="hero-flow__copy">
          <h1 className="hero-copy__name">{identity.name}.</h1>
          <p className="hero-copy__role">{identity.role}</p>
          <p className="hero-copy__intro">{identity.intro}</p>
          <div className="hero-copy__actions">
            <a className="cta cta--arrow" href="#karya">
              Lihat karya <span aria-hidden="true">↓</span>
            </a>
            <a className="cta cta--ghost" href="#kontak">
              Kontak
            </a>
          </div>
        </div>

        {/* Cuplikan School Tour langsung terlihat di layar pertama */}
        <figure className="hero-flow__peek">
          <a
            href="#karya"
            className="hero-flow__peek-frame"
            aria-label="Gulir ke bagian School Tour SMK Telkom Purwokerto"
          >
            <picture>
              {project.mobileImage && <source media="(max-width: 767px)" srcSet={project.mobileImage} />}
              <img
                className="hero-flow__peek-img"
                src={src}
                alt={project.alt || `Cuplikan ${project.title}`}
                fetchPriority="high"
              />
            </picture>
          </a>
          <figcaption className="hero-flow__peek-cap">
            <span>School Tour · {project.shortTitle || project.title}</span>
            <span className="hero-flow__peek-hint">Peta kampus interaktif</span>
          </figcaption>
        </figure>
      </section>

      <section id="karya" tabIndex={-1} className="tour-flow" aria-labelledby="tour-heading-flow">
        <header className="chapter-head">
          <p className="chapter-code">01 / School Tour</p>
          <h2 id="tour-heading-flow" className="chapter-title">
            {project.title}
          </h2>
          <p className="chapter-lead">{project.contribution}</p>
        </header>

        <div
          ref={mobileRevealRef}
          className="tour-flow__media"
          data-reveal-active={!reduced || undefined}
        >
          <picture>
            {project.mobileImage && <source media="(max-width: 767px)" srcSet={project.mobileImage} />}
            <img
              className="tour-flow__img"
              src={src}
              alt={project.alt || `Tampilan ${project.title}`}
              data-project-thumb={id}
            />
          </picture>
        </div>

        <ol className="tour-notes tour-notes--flow">
          {TOUR_NOTES.map(note => (
            <li key={note.step} className="tour-note tour-note--flow">
              <div className="tour-note__head-static">
                <span className="tour-note__num">{note.step}</span>
                <h3 className="tour-note__heading">{note.title}</h3>
              </div>
              <p className="tour-note__body">{note.body}</p>
            </li>
          ))}
        </ol>

        <div className="tour-rail__actions">
          <a
            href={projectPath(project)}
            data-project-cta={id}
            className="cta cta--small cta--arrow"
            onClick={e => handleOpenCase(e, 'karya')}
          >
            Buka studi kasus <span aria-hidden="true">→</span>
            <span className="sr-only"> {project.title}</span>
          </a>
          {isValidLink(project.demoUrl) && (
            <a className="text-link" href={project.demoUrl} target="_blank" rel="noopener noreferrer">
              Lihat demo <ExternalIcon />
              <span className="sr-only"> {project.title} (tab baru)</span>
            </a>
          )}
        </div>
      </section>
    </div>
  );
}
