import { useEffect, useRef, useState } from 'react';
import CircularCarousel, { type CircularCarouselHandle } from './CircularCarousel/CircularCarousel';
import { isValidLink, projects, type Project } from '../content';
import { useCovers } from '../covers';
import { lenis, useMediaQuery } from '../motion';

const pad = (n: number) => String(n).padStart(2, '0');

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

function Caption({ index, onDetail }: { index: number; onDetail: () => void }) {
  const project = projects[index];
  return (
    <div className="caption" aria-live="polite">
      <p className="caption__count">
        {pad(index + 1)} <span aria-hidden="true">/</span>
        <span className="sr-only"> dari </span> {pad(projects.length)}
      </p>
      <h3 className="caption__title" key={index}>
        {project.title}
      </h3>
      <div className="caption__body">
        {project.contribution && (
          <p>
            <span className="label">Kontribusi</span> {project.contribution}
          </p>
        )}
        <div className="caption__actions">
          <button type="button" className="text-button" onClick={onDetail}>
            Buka detail <span aria-hidden="true">→</span>
          </button>
          <ProjectLinks project={project} />
        </div>
      </div>
    </div>
  );
}

export default function Works({ reduced }: { reduced: boolean }) {
  const srcs = useCovers(projects);
  const carousel = useRef<CircularCarouselHandle>(null);
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState<number | null>(null);
  const narrow = useMediaQuery('(max-width: 640px)');

  const items = (srcs ?? []).map((src, i) => ({
    src,
    focus: projects[i].focus,
    alt: projects[i].alt || `Tampilan ${projects[i].title}`,
    title: projects[i].title,
  }));

  return (
    <section className="section works" aria-labelledby="karya">
      <header className="section__head">
        <p className="section__no" aria-hidden="true">
          01
        </p>
        <h2 id="karya" tabIndex={-1}>
          Karya pilihan
        </h2>
      </header>

      {reduced ? (
        <ol className="work-list">
          {projects.map((p, i) => (
            <li key={p.title} className="work-list__item">
              {srcs && <img src={srcs[i]} alt={p.alt || `Tampilan ${p.title}`} style={{ objectPosition: p.focus }} />}
              <div>
                <h3>{p.title}</h3>
                {p.contribution && (
                  <p>
                    <span className="label">Kontribusi</span> {p.contribution}
                  </p>
                )}
                <div className="caption__actions">
                  <button type="button" className="text-button" onClick={() => setOpen(i)}>
                    Buka detail <span aria-hidden="true">→</span>
                    <span className="sr-only"> {p.title}</span>
                  </button>
                  <ProjectLinks project={p} />
                </div>
              </div>
            </li>
          ))}
        </ol>
      ) : (
        <>
          <div className="works__stage">
            <div className="works__orbit" aria-hidden="true" />
            {srcs && (
              <CircularCarousel
                ref={carousel}
                items={items}
                ariaLabel="Karya pilihan. Gunakan panah kiri dan kanan untuk berpindah, Enter untuk membuka detail."
                preset="orbit"
                intro="rise"
                autoplay="off"
                cardWidth={560}
                bleed={narrow ? 1.7 : 1}
                aspectRatio={1.6}
                gap={narrow ? 10 : 30}
                tilt={-9}
                parallax={0.12}
                stretch={0.2}
                depthFade={0.7}
                fadeColor="#F5F1E8"
                cornerRadius={10}
                onChange={setActive}
                onItemClick={(_, i) => i === active && setOpen(i)}
              />
            )}
          </div>
          <div className="works__controls">
            <button type="button" className="round-button" onClick={() => carousel.current?.prev()} aria-label="Proyek sebelumnya">
              <span aria-hidden="true">←</span>
            </button>
            <p className="works__hint">Seret, pakai tombol, atau tombol panah</p>
            <button type="button" className="round-button" onClick={() => carousel.current?.next()} aria-label="Proyek berikutnya">
              <span aria-hidden="true">→</span>
            </button>
          </div>
          <Caption index={active} onDetail={() => setOpen(active)} />
        </>
      )}

      <DetailDialog
        project={open === null ? null : projects[open]}
        src={open === null ? undefined : srcs?.[open]}
        onClose={() => setOpen(null)}
      />
    </section>
  );
}
