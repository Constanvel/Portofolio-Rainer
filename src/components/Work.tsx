import { useEffect, useLayoutEffect, useRef, useState, type MutableRefObject } from 'react';
import Archive from './Archive';
import ExternalIcon from './ExternalIcon';
import SpotlightCard from './SpotlightCard/SpotlightCard';
import FadeContent from './FadeContent/FadeContent';
import DitheredReveal from '@/components/ui/dithered-reveal';
import { isValidLink, projects, slug, type CaseStudy, type DesignDecision, type Project } from '../content';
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
            {l.label} <ExternalIcon />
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
          <DitheredReveal revealKey={`${slug(project)}-desktop`} duration={380} pixelSize={5} className="case__frame">
            <img src={study.desktop.src} alt={study.desktop.alt} />
            {study.markers.map((m, i) => (
              <span key={i} className="case__marker" style={{ left: `${m.x}%`, top: `${m.y}%` }} aria-hidden="true">
                {i + 1}
              </span>
            ))}
          </DitheredReveal>
          <figcaption>Desktop · {study.heading}</figcaption>
        </figure>
        <figure className="case__mobile">
          <DitheredReveal revealKey={`${slug(project)}-mobile`} duration={420} pixelSize={5} className="detail__reveal">
            <img src={study.mobile.src} alt={study.mobile.alt} />
          </DitheredReveal>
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
            Keputusan antarmuka · Peta di ponsel vs desktop
          </p>
          <p className="case__highlight-text">{mobileLayout.text}</p>
          {desktopLayout && (
            <p className="case__highlight-note">
              <strong>Di desktop:</strong> {desktopLayout.text}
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
          <dt>Pembagian kerja dengan tim</dt>
          <dd>{study.team}</dd>
        </div>
        <div className="case__facts-full">
          <dt>Yang saya kerjakan (Pointer Events, keyboard &amp; slider)</dt>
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
          {study.source.label} <ExternalIcon />
          <span className="sr-only"> (tab baru)</span>
        </a>
      </p>
    </div>
  );
}

function DecisionBlock({ decision }: { decision: DesignDecision }) {
  return (
    <section className="case__highlight decision-block" aria-labelledby="decision-heading">
      <p id="decision-heading" className="label">
        Keputusan desain · {decision.heading}
      </p>
      <dl className="decision-block__list">
        <div>
          <dt>Masalah pengguna</dt>
          <dd>{decision.problem}</dd>
        </div>
        <div>
          <dt>Keputusan yang diambil</dt>
          <dd>{decision.choice}</dd>
        </div>
        <div>
          <dt>Kontribusi Rainer</dt>
          <dd>{decision.contribution}</dd>
        </div>
      </dl>
      {decision.source && isValidLink(decision.source.href) && (
        <p className="case__source decision-block__source">
          Bukti kode/dokumentasi:{' '}
          <a href={decision.source.href} target="_blank" rel="noopener noreferrer">
            {decision.source.label} <ExternalIcon />
            <span className="sr-only"> (tab baru)</span>
          </a>
        </p>
      )}
    </section>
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
      onClose={() => project && !closing && !ref.current?.open && onClose()}
      onClick={e => e.target === e.currentTarget && requestClose()}
    >
      <img ref={flyRef} className="detail__fly" alt="" aria-hidden="true" />
      {activeProject && (
        <div ref={innerRef} className="detail__inner">
          <button className="detail__close" type="button" onClick={requestClose}>
            {backLabel} <span aria-hidden="true">×</span>
          </button>
          <div className="detail__head">
            {activeProject.roleTag && <p className="detail__role">{activeProject.roleTag}</p>}
            <h3 id="detail-title" className="detail__title">
              {activeProject.title}
            </h3>
          </div>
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
                  <DitheredReveal revealKey={`${slug(activeProject)}-main`} duration={380} pixelSize={5} className="detail__reveal">
                    <img className="detail__img" src={src} alt={activeProject.alt || `Tampilan ${activeProject.title}`} />
                  </DitheredReveal>
                )}
                {activeProject.mobileImage && (
                  <DitheredReveal revealKey={`${slug(activeProject)}-mob`} duration={420} pixelSize={5} className="detail__reveal">
                    <img
                      className="detail__img detail__img--mobile"
                      src={activeProject.mobileImage}
                      alt={`${activeProject.title} di ponsel`}
                    />
                  </DitheredReveal>
                )}
              </div>
              {activeProject.decision ? (
                <DecisionBlock decision={activeProject.decision} />
              ) : (
                <p>
                  <strong>Kontribusi saya:</strong> {activeProject.contribution}
                </p>
              )}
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
              {lead.mobileImage && <source media="(max-width: 767px)" srcSet={lead.mobileImage} />}
              <img
                src={srcFor(lead, 0)}
                alt={altFor(lead)}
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
