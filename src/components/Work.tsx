import { useEffect, useLayoutEffect, useRef, useState, type MutableRefObject } from 'react';
import Archive from './Archive';
import ExternalIcon from './ExternalIcon';
import SpotlightCard from './SpotlightCard/SpotlightCard';
import FadeContent from './FadeContent/FadeContent';
import DitheredReveal from '@/components/ui/dithered-reveal';
import { archive, isValidLink, projects, slug, type Project } from '../content';
import { lenis } from '../motion';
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
  const box = thumb?.closest<HTMLElement>('.archive__thumb, .work-media, .hero-work__viewport') ?? thumb;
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
  const hasDemo = isValidLink(project.demoUrl);
  const hasRepo = isValidLink(project.repoUrl);
  if (!hasDemo && !hasRepo) return null;

  return (
    <div className="detail__actions">
      {hasDemo && (
        <a
          className="btn btn--primary"
          href={project.demoUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          <span>Buka demo</span>
          <ExternalIcon />
          <span className="sr-only"> {project.title} (tab baru)</span>
        </a>
      )}
      {hasRepo && (
        <a
          className="btn btn--glass"
          href={project.repoUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          <span>Lihat repositori</span>
          <ExternalIcon />
          <span className="sr-only"> {project.title} (tab baru)</span>
        </a>
      )}
    </div>
  );
}

function TechnicalDisclosure({ project }: { project: Project }) {
  const [open, setOpen] = useState(false);
  const tech = project.technical;
  if (!tech || (!tech.notes.length && !tech.teamContext && !tech.source)) return null;

  return (
    <section className="detail__tech" aria-label="Detail teknis">
      <button
        type="button"
        className="detail__tech-toggle"
        aria-expanded={open}
        onClick={() => setOpen(v => !v)}
      >
        <span>Detail teknis &amp; catatan implementasi</span>
        <span className="detail__tech-icon" aria-hidden="true">
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
            <path
              d="M4 6l4 4 4-4"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      </button>

      <div className="detail__tech-collapse" data-open={open || undefined}>
        <div className="detail__tech-inner">
          <div className="detail__tech-content">
            {tech.notes.length > 0 && (
              <ul className="detail__tech-list">
                {tech.notes.map(note => (
                  <li key={note}>{note}</li>
                ))}
              </ul>
            )}
            {tech.teamContext && <p className="detail__tech-team">{tech.teamContext}</p>}
            {tech.source && isValidLink(tech.source.href) && (
              <p className="detail__tech-source">
                <a href={tech.source.href} target="_blank" rel="noopener noreferrer">
                  {tech.source.label} <ExternalIcon />
                  <span className="sr-only"> (tab baru)</span>
                </a>
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export function DetailDialog({
  project,
  src,
  reduced,
  originRef,
  backLabel = 'Kembali ke karya',
  onSelect,
  onClose,
}: {
  project: Project | null;
  src?: string;
  reduced: boolean;
  originRef: MutableRefObject<OriginSnapshot | null>;
  backLabel?: string;
  onSelect?: (projectSlug: string, trigger?: HTMLElement | null) => void;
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
    if (!rendered) return;
    const prevOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    return () => {
      document.documentElement.style.overflow = prevOverflow;
    };
  }, [rendered]);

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
      dialog.focus({ preventScroll: true });

      if (reduced) return;

      const inner = innerRef.current;
      const fly = flyRef.current;
      const heroImg = dialog.querySelector<HTMLImageElement>('.detail__shot-img');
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
  const activeSlug = activeProject ? slug(activeProject) : '';
  const requestClose = () => {
    if (!project || closing) return;
    onClose();
  };

  return (
    <dialog
      ref={ref}
      tabIndex={-1}
      className="detail"
      data-closing={closing || undefined}
      aria-labelledby="detail-title"
      data-lenis-prevent
      onCancel={e => {
        e.preventDefault();
        requestClose();
      }}
      onClose={() => project && !closing && !ref.current?.open && onClose()}
      onClick={e => e.target === e.currentTarget && requestClose()}
    >
      <img ref={flyRef} className="detail__fly" alt="" aria-hidden="true" />
      {activeProject && (
        <div ref={innerRef} className="detail__inner">
          <div className="detail__topbar">
            <button className="btn btn--glass detail__back" type="button" onClick={requestClose}>
              <span aria-hidden="true">←</span>
              <span>{backLabel}</span>
            </button>
            <div className="detail__topbar-right">
              <span className="detail__topbar-period">{activeProject.period}</span>
              <button
                className="btn btn--glass detail__x"
                type="button"
                aria-label={`Tutup detail ${activeProject.title}`}
                onClick={requestClose}
              >
                <span aria-hidden="true">✕</span>
              </button>
            </div>
          </div>

          <div className="detail__body">
            {/* 1. Project Overview */}
            <header className="detail__head">
              {(activeProject.roleTag || activeProject.role) && (
                <p className="detail__role">{activeProject.roleTag || activeProject.role}</p>
              )}
              <h2 id="detail-title" className="detail__title">
                {activeProject.title}
              </h2>
              <p className="detail__overview">{activeProject.overview}</p>
            </header>

            {/* 2. Project Metadata */}
            <dl className="detail__meta" aria-label="Informasi proyek">
              <div className="detail__meta-item">
                <dt>Peran</dt>
                <dd>{activeProject.role}</dd>
              </div>
              <div className="detail__meta-item">
                <dt>Periode</dt>
                <dd>{activeProject.period}</dd>
              </div>
              {activeProject.tags && activeProject.tags.length > 0 && (
                <div className="detail__meta-item">
                  <dt>Teknologi</dt>
                  <dd>{activeProject.tags.join(' · ')}</dd>
                </div>
              )}
            </dl>

            {/* 3. Visual Showcase */}
            {(src || activeProject.mobileImage) && (
              <section className="detail__showcase" aria-label="Tampilan proyek">
                <div className="detail__shots">
                  {src && (
                    <figure className="detail__shot-fig">
                      <DitheredReveal
                        revealKey={`${activeSlug}-primary`}
                        duration={340}
                        pixelSize={5}
                        className="detail__reveal"
                      >
                        <img
                          className="detail__shot-img"
                          src={src}
                          alt={activeProject.alt || `Tampilan ${activeProject.title}`}
                          width={activeProject.imageSize?.width}
                          height={activeProject.imageSize?.height}
                          decoding="async"
                        />
                      </DitheredReveal>
                      {activeProject.mobileImage && <figcaption className="detail__caption">Desktop</figcaption>}
                    </figure>
                  )}

                  {activeProject.mobileImage && (
                    <figure className="detail__shot-fig detail__shot-fig--mobile">
                      <DitheredReveal
                        revealKey={`${activeSlug}-mobile`}
                        duration={380}
                        pixelSize={5}
                        className="detail__reveal"
                      >
                        <img
                          className="detail__shot-img detail__shot-img--phone"
                          src={activeProject.mobileImage}
                          alt={`${activeProject.title} di ponsel`}
                          width={activeProject.mobileImageSize?.width}
                          height={activeProject.mobileImageSize?.height}
                          decoding="async"
                        />
                      </DitheredReveal>
                      <figcaption className="detail__caption">Ponsel</figcaption>
                    </figure>
                  )}
                </div>

                {activeProject.extra && (
                  <figure className="detail__extra">
                    <DitheredReveal
                      revealKey={`${activeSlug}-extra`}
                      duration={380}
                      pixelSize={5}
                      className="detail__reveal"
                    >
                      <img
                        className="detail__shot-img detail__shot-img--extra"
                        src={activeProject.extra.src}
                        alt={activeProject.extra.alt}
                        width={activeProject.extraSize?.width}
                        height={activeProject.extraSize?.height}
                        loading="lazy"
                        decoding="async"
                      />
                    </DitheredReveal>
                    <figcaption className="detail__caption">{activeProject.extra.caption}</figcaption>
                  </figure>
                )}
              </section>
            )}

            {/* 4. Problem & Solution (asymmetric editorial split) */}
            <section className="detail__ps" aria-label="Masalah dan solusi">
              <div className="detail__ps-col">
                <h3 className="detail__eyebrow">Masalah pengguna</h3>
                <p className="detail__copy">{activeProject.problem}</p>
              </div>
              <div className="detail__ps-col">
                <h3 className="detail__eyebrow">Solusi yang dibangun</h3>
                <p className="detail__copy">{activeProject.solution}</p>
              </div>
            </section>

            {/* 5. My Contribution */}
            <section className="detail__contrib" aria-label="Kontribusi saya">
              <h3 className="detail__eyebrow">Kontribusi saya</h3>
              <p className="detail__contrib-lead">{activeProject.contributionSummary}</p>
              {activeProject.contributionPoints && activeProject.contributionPoints.length > 0 && (
                <ul className="detail__points">
                  {activeProject.contributionPoints.map(point => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              )}
            </section>

            {/* 6. Progressive Disclosure: Detail teknis */}
            <TechnicalDisclosure key={activeSlug} project={activeProject} />

            {/* 7. Project Links */}
            <footer className="detail__footer">
              <ProjectLinks project={activeProject} />
              {!activeProject.technical?.teamContext && activeProject.team && (
                <p className="detail__team-note">{activeProject.team}</p>
              )}
              <nav className="detail__related" aria-label="Proyek lainnya">
                <p className="detail__eyebrow">Proyek lainnya</p>
                <ul className="detail__related-list">
                  {[...projects, ...archive]
                    .filter(other => slug(other) !== activeSlug)
                    .map(other => {
                      const otherSlug = slug(other);
                      return (
                        <li key={other.title}>
                          <a
                            href={projectPath(other)}
                            onClick={e => {
                              if (!onSelect || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                              e.preventDefault();
                              onSelect(otherSlug, e.currentTarget);
                            }}
                          >
                            {other.shortTitle || other.title}
                          </a>
                        </li>
                      );
                    })}
                </ul>
              </nav>
            </footer>
          </div>
        </div>
      )}
    </dialog>
  );
}

/**
 * Tab Karya: hierarki ukuran yang jelas antara studi kasus utama (School Tour)
 * dan 2 karya pendamping (HyTrack & SAGARA), diikuti Arsip karya.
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
  const lead = projects[0];
  const secondary = projects.slice(1);
  const srcFor = (p: Project, i: number) => p.image || srcs?.[i] || '';
  const altFor = (p: Project) => p.alt || `Tampilan ${p.title}`;

  const handleOpen = (e: React.MouseEvent<HTMLAnchorElement>, target: Project, index: number) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    onActive(index);
    onOpen(target, e.currentTarget);
  };

  return (
    <div className="work">
      <h2 className="sr-only">Karya unggulan</h2>

      {/* Karya utama: studi kasus School Tour */}
      <SpotlightCard className="lead-work" data-highlighted={active === 0 || undefined}>
        <div className="lead-work__grid">
          <div className="work-media work-media--map">
            <picture>
              {lead.mobileImage && (
                <source
                  media="(max-width: 767px)"
                  srcSet={lead.mobileImage}
                  width={lead.mobileImageSize?.width}
                  height={lead.mobileImageSize?.height}
                />
              )}
              <img
                src={srcFor(lead, 0)}
                alt={altFor(lead)}
                width={lead.imageSize?.width}
                height={lead.imageSize?.height}
                decoding="async"
                data-project-thumb={slug(lead)}
              />
            </picture>
          </div>

          <div className="lead-work__body">
            <div className="lead-work__top">
              <p className="work-meta">
                {lead.roleTag && <span className="work-meta__role">{lead.roleTag}</span>}
                <span className="work-meta__sep" aria-hidden="true">·</span>
                <span>{lead.period}</span>
              </p>
              <h3 className="work-title">{lead.title}</h3>
              <p className="work__summary">{lead.summary}</p>
            </div>

            <div className="work__contribution">
              <span className="label">Kontribusi saya</span>
              <p>{lead.contribution}</p>
            </div>

            {lead.tags && (
              <p className="work-stack" aria-label="Teknologi utama">
                {lead.tags.join(' · ')}
              </p>
            )}

            <div className="lead-work__actions">
              <a
                href={projectPath(lead)}
                data-project-cta={slug(lead)}
                className="cta cta--small cta--arrow"
                onClick={e => handleOpen(e, lead, 0)}
              >
                Buka studi kasus <span aria-hidden="true">→</span>
                <span className="sr-only"> {lead.title}</span>
              </a>
              {isValidLink(lead.demoUrl) && (
                <a className="work-ext" href={lead.demoUrl} target="_blank" rel="noopener noreferrer">
                  Lihat demo <ExternalIcon />
                  <span className="sr-only"> {lead.title} (tab baru)</span>
                </a>
              )}
            </div>
          </div>
        </div>
      </SpotlightCard>

      {/* Karya pendamping: HyTrack & SAGARA */}
      <div className="work-grid">
        {secondary.map((p, idx) => {
          const index = idx + 1;
          const id = slug(p);
          return (
            <SpotlightCard
              key={p.title}
              className="work-card"
              data-highlighted={active === index || undefined}
            >
              <a
                href={projectPath(p)}
                className="work-media work-media--interactive"
                tabIndex={-1}
                aria-hidden="true"
                onClick={e => handleOpen(e, p, index)}
              >
                <img
                  src={srcFor(p, index)}
                  alt=""
                  width={p.imageSize?.width}
                  height={p.imageSize?.height}
                  loading="lazy"
                  decoding="async"
                  data-project-thumb={id}
                  style={p.focus ? { objectPosition: p.focus } : undefined}
                />
              </a>

              <div className="work-card__body">
                <p className="work-meta">
                  {p.roleTag && <span className="work-meta__role">{p.roleTag}</span>}
                  <span className="work-meta__sep" aria-hidden="true">·</span>
                  <span>{p.period}</span>
                </p>
                <h3 className="work-card__title">{p.title}</h3>
                <p className="work-card__summary">{p.summary}</p>
                <p className="work-card__contrib">{p.contribution}</p>

                {p.tags && (
                  <p className="work-stack" aria-label={`Teknologi ${p.title}`}>
                    {p.tags.join(' · ')}
                  </p>
                )}

                <div className="work-card__actions">
                  <a
                    href={projectPath(p)}
                    data-project-cta={id}
                    className="work-card__cta cta--arrow"
                    onClick={e => handleOpen(e, p, index)}
                  >
                    Buka detail <span aria-hidden="true">→</span>
                    <span className="sr-only"> {p.title}</span>
                  </a>
                  {isValidLink(p.demoUrl) && (
                    <a className="work-ext" href={p.demoUrl} target="_blank" rel="noopener noreferrer">
                      Demo <ExternalIcon />
                      <span className="sr-only"> {p.title} (tab baru)</span>
                    </a>
                  )}
                </div>
              </div>
            </SpotlightCard>
          );
        })}
      </div>

      <FadeContent reduced={reduced}>
        <Archive onOpen={onOpen} />
      </FadeContent>
    </div>
  );
}
