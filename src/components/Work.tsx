import { useEffect, useRef, useState } from 'react';
import CircularCarousel, { type CircularCarouselHandle } from './CircularCarousel/CircularCarousel';
import { isValidLink, projects, type Project } from '../content';
import { lenis, useMediaQuery } from '../motion';

export const pad = (n: number) => String(n).padStart(2, '0');

function ProjectLinks({ project }: { project: Project }) {
  const links = [
    { label: 'Detail proyek', href: project.detailUrl },
    { label: 'Lihat demo', href: project.demoUrl },
  ].filter(l => isValidLink(l.href));
  if (!links.length) return null;
  return (
    <ul className="links">
      {links.map(l => (
        <li key={l.label}>
          <a href={l.href} target="_blank" rel="noopener noreferrer">
            {l.label} <span aria-hidden="true">↗</span>
            <span className="sr-only"> (tab baru)</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

function DetailDialog({ project, src, onClose }: { project: Project | null; src?: string; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog || !project) return;
    dialog.showModal();
    lenis?.stop();
    return () => {
      lenis?.start();
      if (dialog.open) dialog.close();
    };
  }, [project]);

  return (
    <dialog
      ref={ref}
      className="detail"
      aria-labelledby="detail-title"
      data-lenis-prevent
      onClose={onClose}
      onClick={e => e.target === e.currentTarget && ref.current?.close()}
    >
      {project && (
        <div className="detail__inner">
          <button className="detail__close" type="button" autoFocus onClick={() => ref.current?.close()}>
            Tutup <span aria-hidden="true">×</span>
          </button>
          {src && <img className="detail__img" src={src} alt={project.alt || `Tampilan ${project.title}`} />}
          <h3 id="detail-title" className="detail__title">
            {project.title}
          </h3>
          {project.contribution && (
            <p>
              <strong>Kontribusi saya:</strong> {project.contribution}
            </p>
          )}
          {project.description && <p>{project.description}</p>}
          {!project.contribution && !project.description && (
            <p className="muted">Detail proyek ini sedang dilengkapi.</p>
          )}
          <ProjectLinks project={project} />
        </div>
      )}
    </dialog>
  );
}

function ProjectInfo({ project, onDetail }: { project: Project; onDetail: () => void }) {
  return (
    <div className="info">
      {project.contribution && (
        <p className="info__contribution">
          <span className="label">Kontribusi</span> {project.contribution}
        </p>
      )}
      <div className="info__actions">
        <button type="button" className="text-button" onClick={onDetail}>
          Buka detail <span aria-hidden="true">→</span>
          <span className="sr-only"> {project.title}</span>
        </button>
        <ProjectLinks project={project} />
      </div>
    </div>
  );
}

/**
 * Tab Karya: Circular Carousel (atau preview statis di ponsel / reduced motion) + keterangan.
 * `active` dimiliki App, jadi pintasan di bawah panel, carousel, dan keterangan membaca indeks yang sama.
 */
export default function Work({
  active,
  onActive,
  srcs,
  reduced,
}: {
  active: number;
  onActive: (index: number) => void;
  srcs: string[] | null;
  reduced: boolean;
}) {
  const carousel = useRef<CircularCarouselHandle>(null);
  const shown = useRef(active); // indeks yang sedang di depan carousel
  const [open, setOpen] = useState<number | null>(null);
  const phone = useMediaQuery('(max-width: 640px)');
  const staticStage = phone || reduced;
  const project = projects[active];
  const alt = (p: Project) => p.alt || `Tampilan ${p.title}`;

  // Pilihan dari luar (pintasan) memutar carousel; perubahan dari carousel sendiri tidak dipantulkan balik.
  useEffect(() => {
    if (shown.current !== active) carousel.current?.goTo(active);
    shown.current = active;
  }, [active]);

  const items = (srcs ?? []).map((src, i) => ({ src, focus: projects[i].focus, alt: alt(projects[i]), title: projects[i].title }));

  return (
    <div className="work">
      <div className="stage">
        {srcs &&
          (staticStage ? (
            <figure className="preview">
              <img key={active} src={srcs[active]} alt={alt(project)} style={{ objectPosition: project.focus }} />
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
              cardWidth={620}
              aspectRatio={1.6}
              gap={20}
              tilt={-4}
              bleed={1.5}
              parallax={0.08}
              stretch={0.15}
              depthFade={0.8}
              fadeColor="#1d1622"
              cornerRadius={10}
              onChange={i => {
                shown.current = i;
                onActive(i);
              }}
              onItemClick={(_, i) => i === active && setOpen(i)}
            />
          ))}
      </div>

      <div className="work__caption">
        <h2 className="eyebrow">Karya pilihan</h2>
        <div aria-live="polite">
          <p className="count">
            {pad(active + 1)} <span aria-hidden="true">/</span>
            <span className="sr-only"> dari </span> {pad(projects.length)}
          </p>
          <h3 className="work-title" key={active}>
            {project.title}
          </h3>
        </div>
        <ProjectInfo project={project} onDetail={() => setOpen(active)} />
        <div className="work__controls">
          <button type="button" className="round-button" onClick={() => onActive((active + projects.length - 1) % projects.length)} aria-label="Proyek sebelumnya">
            <span aria-hidden="true">←</span>
          </button>
          <button type="button" className="round-button" onClick={() => onActive((active + 1) % projects.length)} aria-label="Proyek berikutnya">
            <span aria-hidden="true">→</span>
          </button>
        </div>
      </div>

      <DetailDialog project={open === null ? null : projects[open]} src={open === null ? undefined : srcs?.[open]} onClose={() => setOpen(null)} />
    </div>
  );
}
