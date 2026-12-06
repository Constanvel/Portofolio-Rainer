import { useEffect, useLayoutEffect, useRef, useState, type MutableRefObject } from 'react';
import CircularCarousel, { type CircularCarouselHandle } from './CircularCarousel/CircularCarousel';
import Archive from './Archive';
import { isValidLink, projects, slug, type CaseStudy, type Project } from '../content';
import { lenis, useMediaQuery } from '../motion';
import { projectPath } from '../seo';

export const pad = (n: number) => String(n).padStart(2, '0');

export interface OriginSnapshot {
  slug: string;
  trigger: HTMLElement | null;
  scrollY: number;
  thumbRect: DOMRect | null;
  thumbSrc: string | null;
  thumbRadius: string;
  thumbReady: boolean;
}

const EASE_OUT_CUBIC = 'cubic-bezier(0.22, 1, 0.36, 1)';

const isRectVisible = (r: DOMRect) =>
  r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < window.innerHeight && r.right > 0 && r.left < window.innerWidth;

const sameAsset = (a?: string | null, b?: string | null) => {
  if (!a || !b) return false;
  if (a === b) return true;
  try {
    return new URL(a, location.origin).pathname === new URL(b, location.origin).pathname;
  } catch {
    return false;
  }
};

const findThumb = (id: string) => document.querySelector<HTMLImageElement>(`img[data-project-thumb="${id}"]`);

export function captureOrigin(targetProject: Project, trigger?: HTMLElement | null): OriginSnapshot {
  const id = slug(targetProject);
  const thumb = findThumb(id);
  const box = thumb?.closest<HTMLElement>('.archive__thumb') ?? thumb;
  const rect = box ? box.getBoundingClientRect() : null;
  return {
    slug: id,
    trigger: trigger ?? (document.activeElement as HTMLElement | null),
    scrollY: window.scrollY,
    thumbRect: rect && isRectVisible(rect) ? rect : null,
    thumbSrc: thumb?.currentSrc || thumb?.getAttribute('src') || null,
    thumbRadius: box ? getComputedStyle(box).borderRadius : '8px',
    thumbReady: Boolean(thumb && thumb.complete && thumb.naturalWidth > 0),
  };
}

function ProjectLinks({ project }: { project: Project }) {
  const links = [
    { label: 'Lihat demo', href: project.demoUrl },
    { label: 'Lihat repo', href: project.repoUrl },
  ].filter(l => isValidLink(l.href));
  if (!links.length) return null;
  return (
    <ul className="links">
      {links.map(l => (
        <li key={l.label}>
          <a href={l.href} target="_blank" rel="noopener noreferrer">
            {l.label} <span aria-hidden="true">↗</span>
            <span className="sr-only"> {project.title} (tab baru)</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

function CaseTop({ project, study }: { project: Project; study: CaseStudy }) {
  return (
    <div className="case case--top">
      <div className="case__shots">
        <figure className="case__desktop">
          <div className="case__frame">
            <img src={study.desktop.src} alt={study.desktop.alt} />
            {study.markers.map((m, i) => (
              <span key={i} className="case__marker" style={{ left: `${m.x}%`, top: `${m.y}%` }} aria-hidden="true">
                {i + 1}
              </span>
            ))}
          </div>
          <figcaption>Desktop · {study.heading}</figcaption>
        </figure>
        <figure className="case__mobile">
          <img src={study.mobile.src} alt={study.mobile.alt} />
          <figcaption>Ponsel</figcaption>
        </figure>
      </div>
      <ol className="case__markers">
        {study.markers.map((m, i) => (
          <li key={i}>
            <span aria-hidden="true">{i + 1}</span> {m.label}
          </li>
        ))}
      </ol>
      <ProjectLinks project={project} />
    </div>
  );
}

function CaseDetails({ project, study }: { project: Project; study: CaseStudy }) {
  const mobileLayout = study.layout.find(l => l.screen.toLowerCase() === 'ponsel');
  const desktopLayout = study.layout.find(l => l.screen.toLowerCase() !== 'ponsel');
  return (
    <div className="case case--details">
      {mobileLayout && (
        <section className="case__highlight" aria-labelledby="case-decision-title">
          <p id="case-decision-title" className="label">
            Keputusan antarmuka · Kontrol navigasi peta di ponsel
          </p>
          <p className="case__highlight-text">{mobileLayout.text}</p>
          {desktopLayout && (
            <p className="case__highlight-note">
              <strong>Bandingkan dengan desktop:</strong> {desktopLayout.text}
            </p>
          )}
        </section>
      )}
      <dl className="case__facts">
        <div>
          <dt>Kebutuhan pengguna</dt>
          <dd>{study.need}</dd>
        </div>
        <div>
          <dt>Desain Figma &amp; hasil tim</dt>
          <dd>
            {study.team} {project.team}
          </dd>
        </div>
        <div className="case__facts-full">
          <dt>Rincian teknis (Pointer Events, keyboard &amp; slider)</dt>
          <dd>
            <ul>
              {study.mine.map(m => (
                <li key={m}>{m}</li>
              ))}
            </ul>
          </dd>
        </div>
      </dl>
      {project.summary && (
        <p className="detail__lead">
          <strong>Konteks situs ({project.period}):</strong> {project.summary}
        </p>
      )}
      {project.points && (
        <ul className="detail__points">
          {project.points.map(p => (
            <li key={p}>{p}</li>
          ))}
        </ul>
      )}
      {project.extra && (
        <figure className="detail__extra">
          <img className="detail__img" src={project.extra.src} alt={project.extra.alt} loading="lazy" />
          <figcaption>{project.extra.caption}</figcaption>
        </figure>
      )}
      <p className="case__source">
        Sumber:{' '}
        <a href={study.source.href} target="_blank" rel="noopener noreferrer">
          {study.source.label} <span aria-hidden="true">↗</span>
          <span className="sr-only"> (tab baru)</span>
        </a>
      </p>
    </div>
  );
}

export function DetailDialog({
  project,
  src,
  reduced,
  originRef,
  backLabel = 'Kembali ke karya',
  onClose,
}: {
  project: Project | null;
  src?: string;
  reduced: boolean;
  originRef: MutableRefObject<OriginSnapshot | null>;
  backLabel?: string;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const flyRef = useRef<HTMLImageElement>(null);
  const [rendered, setRendered] = useState<Project | null>(project);
  const [closing, setClosing] = useState(false);
  const animsRef = useRef<Animation[]>([]);
  const hiddenHeroRef = useRef<HTMLImageElement | null>(null);
  const closeTimerRef = useRef<number | null>(null);

  const cancelTransitions = () => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    for (const anim of animsRef.current) anim.cancel();
    animsRef.current = [];
    if (hiddenHeroRef.current) {
      hiddenHeroRef.current.style.opacity = '';
      hiddenHeroRef.current = null;
    }
    const fly = flyRef.current;
    if (fly) {
      fly.style.display = 'none';
      fly.removeAttribute('src');
    }
  };

  const restoreFocus = (closedProject: Project) => {
    const id = slug(closedProject);
    const origin = originRef.current?.slug === id ? originRef.current : null;
    if (origin && Number.isFinite(origin.scrollY)) {
      if (lenis) {
        lenis.resize();
        lenis.scrollTo(origin.scrollY, { immediate: true });
      } else {
        window.scrollTo(0, origin.scrollY);
      }
    }
    const trigger = origin?.trigger;
    const target = trigger?.isConnected ? trigger : document.querySelector<HTMLElement>(`[data-project-cta="${id}"]`);
    target?.focus({ preventScroll: true });
  };

  useEffect(() => {
    return () => {
      cancelTransitions();
      lenis?.start();
    };
  }, []);

  useLayoutEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;

    if (project) {
      if (rendered !== project) {
        cancelTransitions();
        setClosing(false);
        setRendered(project);
        return;
      }

      cancelTransitions();
      setClosing(false);
      if (!dialog.open) dialog.showModal();
      dialog.scrollTop = 0;
      lenis?.stop();
      dialog.querySelector<HTMLElement>('.detail__close')?.focus({ preventScroll: true });

      if (reduced) return;

      const inner = innerRef.current;
      const fly = flyRef.current;
      const heroImg = dialog.querySelector<HTMLImageElement>('.detail__img, .case__desktop img');
      const origin = originRef.current;
      const id = slug(project);

      const canFlip = Boolean(
        origin &&
          origin.slug === id &&
          origin.thumbRect &&
          origin.thumbReady &&
          heroImg &&
          fly &&
          sameAsset(origin.thumbSrc, heroImg.getAttribute('src')) &&
          heroImg.complete &&
          heroImg.naturalWidth > 0
      );

      if (canFlip && origin?.thumbRect && heroImg && fly) {
        const destRect = heroImg.getBoundingClientRect();
        if (destRect.width > 0 && destRect.height > 0) {
          const dx = origin.thumbRect.left - destRect.left;
          const dy = origin.thumbRect.top - destRect.top;
          const sx = origin.thumbRect.width / destRect.width;
          const sy = origin.thumbRect.height / destRect.height;

          heroImg.style.opacity = '0';
          hiddenHeroRef.current = heroImg;

          fly.src = heroImg.currentSrc || heroImg.src;
          fly.style.display = 'block';
          fly.style.left = `${destRect.left}px`;
          fly.style.top = `${destRect.top}px`;
          fly.style.width = `${destRect.width}px`;
          fly.style.height = `${destRect.height}px`;
          fly.style.objectFit = getComputedStyle(heroImg).objectFit || 'contain';
          fly.style.objectPosition = getComputedStyle(heroImg).objectPosition || '50% 50%';

          const flyAnim = fly.animate(
            [
              { transform: `translate3d(${dx}px, ${dy}px, 0) scale(${sx}, ${sy})`, borderRadius: origin.thumbRadius },
              { transform: 'translate3d(0, 0, 0) scale(1, 1)', borderRadius: '6px' },
            ],
            { duration: 290, easing: EASE_OUT_CUBIC }
          );
          flyAnim.onfinish = () => {
            if (hiddenHeroRef.current === heroImg) {
              heroImg.style.opacity = '';
              hiddenHeroRef.current = null;
            }
            fly.style.display = 'none';
            fly.removeAttribute('src');
          };
          animsRef.current.push(flyAnim);
        }
      }

      if (inner) {
        animsRef.current.push(
          inner.animate(
            [
              { opacity: 0, transform: 'translate3d(0, 8px, 0)' },
              { opacity: 1, transform: 'translate3d(0, 0, 0)' },
            ],
            { duration: 270, easing: EASE_OUT_CUBIC }
          )
        );
      }

      dialog.querySelectorAll<HTMLElement>('.detail__title, .detail__lead').forEach(el => {
        animsRef.current.push(
          el.animate(
            [
              { opacity: 0, transform: 'translate3d(0, 6px, 0)' },
              { opacity: 1, transform: 'translate3d(0, 0, 0)' },
            ],
            { duration: 300, easing: EASE_OUT_CUBIC }
          )
        );
      });
      return;
    }

    if (!rendered) return;
    const closingProject = rendered;

    const finishClose = () => {
      cancelTransitions();
      if (dialog.open) dialog.close();
      setClosing(false);
      setRendered(null);
      lenis?.start();
      restoreFocus(closingProject);
    };

    if (reduced || !dialog.open) {
      finishClose();
      return;
    }

    cancelTransitions();
    setClosing(true);

    const inner = innerRef.current;
    const fly = flyRef.current;
    const heroImg = dialog.querySelector<HTMLImageElement>('.detail__img, .case__desktop img');
    const id = slug(closingProject);
    const targetThumb = findThumb(id);
    const targetRect = targetThumb ? targetThumb.getBoundingClientRect() : null;
    const heroRect = heroImg ? heroImg.getBoundingClientRect() : null;

    const canReverseFlip = Boolean(
      targetThumb &&
        targetRect &&
        isRectVisible(targetRect) &&
        heroImg &&
        heroRect &&
        isRectVisible(heroRect) &&
        fly &&
        sameAsset(targetThumb.currentSrc || targetThumb.getAttribute('src'), heroImg.getAttribute('src')) &&
        heroImg.complete &&
        heroImg.naturalWidth > 0
    );

    const closeDuration = canReverseFlip ? 260 : 200;

    if (canReverseFlip && heroImg && heroRect && targetThumb && targetRect && fly) {
      const dx = targetRect.left - heroRect.left;
      const dy = targetRect.top - heroRect.top;
      const sx = targetRect.width / heroRect.width;
      const sy = targetRect.height / heroRect.height;
      const targetRadius = getComputedStyle(targetThumb).borderRadius || '8px';

      heroImg.style.opacity = '0';
      hiddenHeroRef.current = heroImg;

      fly.src = heroImg.currentSrc || heroImg.src;
      fly.style.display = 'block';
      fly.style.left = `${heroRect.left}px`;
      fly.style.top = `${heroRect.top}px`;
      fly.style.width = `${heroRect.width}px`;
      fly.style.height = `${heroRect.height}px`;
      fly.style.objectFit = getComputedStyle(heroImg).objectFit || 'contain';
      fly.style.objectPosition = getComputedStyle(heroImg).objectPosition || '50% 50%';

      animsRef.current.push(
        fly.animate(
          [
            { transform: 'translate3d(0, 0, 0) scale(1, 1)', borderRadius: '6px' },
            { transform: `translate3d(${dx}px, ${dy}px, 0) scale(${sx}, ${sy})`, borderRadius: targetRadius },
          ],
          { duration: closeDuration, easing: EASE_OUT_CUBIC, fill: 'forwards' }
        )
      );
    }

    if (inner) {
      animsRef.current.push(
        inner.animate(
          [
            { opacity: 1, transform: 'translate3d(0, 0, 0)' },
            { opacity: 0, transform: 'translate3d(0, 6px, 0)' },
          ],
          { duration: Math.min(closeDuration, 220), easing: EASE_OUT_CUBIC, fill: 'forwards' }
        )
      );
    }

    closeTimerRef.current = window.setTimeout(finishClose, closeDuration);
  }, [project, rendered, reduced]);

  const activeProject = project ?? rendered;
  const requestClose = () => {
    if (!project || closing) return;
    onClose();
  };

  return (
    <dialog
      ref={ref}
      className="detail"
      data-closing={closing || undefined}
      aria-labelledby="detail-title"
      data-lenis-prevent
      onCancel={e => {
        e.preventDefault();
        requestClose();
      }}
      // Cadangan bila browser menutup sendiri; event close yang telat saat dialog sudah dibuka lagi diabaikan.
      onClose={() => project && !closing && !ref.current?.open && onClose()}
      onClick={e => e.target === e.currentTarget && requestClose()}
    >
      <img ref={flyRef} className="detail__fly" alt="" aria-hidden="true" />
      {activeProject && (
        <div ref={innerRef} className="detail__inner">
          <button className="detail__close" type="button" onClick={requestClose}>
            {backLabel} <span aria-hidden="true">×</span>
          </button>
          <h3 id="detail-title" className="detail__title">
            {activeProject.title}
          </h3>
          {activeProject.caseStudy ? (
            <>
              <p className="detail__contribution">{activeProject.contribution}</p>
              <CaseTop project={activeProject} study={activeProject.caseStudy} />
              <CaseDetails project={activeProject} study={activeProject.caseStudy} />
            </>
          ) : (
            <>
              {activeProject.summary && <p className="detail__lead">{activeProject.summary}</p>}
              {activeProject.purpose && (
                <p className="detail__lead">
                  <strong>Tujuan:</strong> {activeProject.purpose}
                </p>
              )}
              <p className="detail__lead">
                <strong>Periode:</strong> {activeProject.period}
              </p>
              <div className="detail__shots">
                {src && (
                  <img className="detail__img" src={src} alt={activeProject.alt || `Tampilan ${activeProject.title}`} />
                )}
                {activeProject.mobileImage && (
                  <img
                    className="detail__img detail__img--mobile"
                    src={activeProject.mobileImage}
                    alt={`${activeProject.title} di ponsel`}
                  />
                )}
              </div>
              <p>
                <strong>Kontribusi saya:</strong> {activeProject.contribution}
              </p>
              {activeProject.points && (
                <ul className="detail__points">
                  {activeProject.points.map(p => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
              )}
              {activeProject.extra && (
                <figure className="detail__extra">
                  <img className="detail__img" src={activeProject.extra.src} alt={activeProject.extra.alt} loading="lazy" />
                  <figcaption>{activeProject.extra.caption}</figcaption>
                </figure>
              )}
              <p className="muted">{activeProject.team}</p>
              <ProjectLinks project={activeProject} />
            </>
          )}
        </div>
      )}
    </dialog>
  );
}

/**
 * Tab Karya: carousel + keterangan sebagai satu komposisi, lalu arsip karya.
 * `active` dan `detail` dimiliki App, jadi pintasan, kartu, panah, keterangan, dan URL membaca state yang sama.
 */
export default function Work({
  active,
  onActive,
  srcs,
  reduced,
  onOpen,
}: {
  active: number;
  onActive: (index: number) => void;
  srcs: string[] | null;
  reduced: boolean;
  onOpen: (project: Project, trigger?: HTMLElement | null) => void;
}) {
  const carousel = useRef<CircularCarouselHandle>(null);
  const indexRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const swipeStart = useRef<{ x: number; y: number } | null>(null);
  const shown = useRef(active); // indeks yang sedang di depan carousel
  const phone = useMediaQuery('(max-width: 640px)');
  const staticStage = phone || reduced;
  const project = projects[active];
  const alt = (p: Project) => p.alt || `Sampul ${p.title}`;
  const step = (d: number) => onActive((active + d + projects.length) % projects.length);

  const handleIndexKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, i: number) => {
    let next: number | null = null;
    if (e.key === 'ArrowRight') next = (i + 1) % projects.length;
    else if (e.key === 'ArrowLeft') next = (i - 1 + projects.length) % projects.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = projects.length - 1;
    if (next === null) return;
    e.preventDefault();
    onActive(next);
    indexRefs.current[next]?.focus();
  };

  // Pilihan dari luar (pintasan, panah) memutar carousel; perubahan dari carousel sendiri tidak dipantulkan balik.
  useEffect(() => {
    if (shown.current !== active) carousel.current?.goTo(active);
    shown.current = active;
  }, [active]);

  const items = (srcs ?? []).map((src, i) => ({ src, focus: projects[i].focus, alt: alt(projects[i]), title: projects[i].title }));

  return (
    <div className="work">
      <h2 className="eyebrow work__eyebrow">Karya pilihan</h2>
      <div className="stage">
        {srcs &&
          (staticStage ? (
            <figure
              className="preview"
              onPointerDown={e => {
                swipeStart.current = { x: e.clientX, y: e.clientY };
              }}
              onPointerUp={e => {
                const start = swipeStart.current;
                swipeStart.current = null;
                if (!start) return;
                const dx = e.clientX - start.x;
                const dy = e.clientY - start.y;
                if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.2) {
                  step(dx < 0 ? 1 : -1);
                }
              }}
              onPointerCancel={() => {
                swipeStart.current = null;
              }}
            >
              <img
                key={active}
                data-project-thumb={slug(project)}
                src={srcs[active]}
                alt={alt(project)}
                draggable={false}
                style={{ objectPosition: project.focus }}
              />
            </figure>
          ) : (
            <CircularCarousel
              ref={carousel}
              items={items}
              initialIndex={active}
              ariaLabel="Galeri karya. Panah kiri dan kanan untuk berpindah, Enter untuk membuka detail."
              preset="orbit"
              intro="none"
              autoplay="off"
              cardWidth={600}
              aspectRatio={1.6}
              gap={22}
              tilt={-3}
              bleed={1.35}
              parallax={0.06}
              stretch={0.12}
              depthFade={0.85}
              fadeColor="#1d1622"
              cornerRadius={10}
              onChange={i => {
                shown.current = i;
                onActive(i);
              }}
              onItemClick={(_, i) => i === active && onOpen(projects[i], null)}
            />
          ))}
      </div>

      <nav className="work__index" aria-label="Pilih proyek">
        {projects.map((p, i) => (
          <button
            key={p.title}
            ref={el => {
              indexRefs.current[i] = el;
            }}
            type="button"
            className="work__index-item"
            aria-pressed={i === active}
            data-active={i === active || undefined}
            onClick={() => onActive(i)}
            onKeyDown={e => handleIndexKeyDown(e, i)}
          >
            <span className="work__index-num">{pad(i + 1)}</span>
            <span>{p.indexLabel || p.shortTitle || p.title}</span>
          </button>
        ))}
      </nav>

      <div className="work__caption">
        {/* Semua keterangan ditumpuk di satu sel: tinggi tetap, ganti proyek cukup crossfade. */}
        <div className="work__head" aria-live="polite">
          <p className="count">
            {pad(active + 1)} <span aria-hidden="true">/</span>
            <span className="sr-only"> dari </span> {pad(projects.length)}
          </p>
          <div className="stack">
            {projects.map((p, i) => (
              <div key={p.title} data-on={i === active || undefined}>
                <h3 className="work-title">{p.title}</h3>
                <p className="work__summary">{p.summary}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="work__body">
          <div className="stack">
            {projects.map((p, i) => (
              <p key={p.title} className="work__contribution" data-on={i === active || undefined}>
                <span className="label">Kontribusi saya</span>
                {p.contribution}
              </p>
            ))}
          </div>
          <div className="work__actions">
            <a
              href={projectPath(project)}
              data-project-cta={slug(project)}
              className="cta cta--small cta--arrow"
              onClick={e => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                e.preventDefault();
                onOpen(project, e.currentTarget);
              }}
            >
              Buka detail <span aria-hidden="true">→</span>
              <span className="sr-only"> {project.title}</span>
            </a>
            <div className="work__controls">
              <button type="button" className="round-button" onClick={() => step(-1)} aria-label="Proyek sebelumnya">
                <span aria-hidden="true">←</span>
              </button>
              <button type="button" className="round-button" onClick={() => step(1)} aria-label="Proyek berikutnya">
                <span aria-hidden="true">→</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <Archive onOpen={onOpen} />
    </div>
  );
}
