import { useEffect, useRef } from 'react';
import CircularCarousel, { type CircularCarouselHandle } from './CircularCarousel/CircularCarousel';
import Archive from './Archive';
import { isValidLink, projects, type CaseStudy, type Project } from '../content';
import { lenis, useMediaQuery } from '../motion';
import { projectPath } from '../seo';

export const pad = (n: number) => String(n).padStart(2, '0');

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

function Case({ study }: { study: CaseStudy }) {
  return (
    <div className="case">
      <p className="case__lead">{study.heading}</p>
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
          <figcaption>Desktop</figcaption>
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
      <dl className="case__facts">
        <div>
          <dt>Kebutuhan pengguna</dt>
          <dd>{study.need}</dd>
        </div>
        <div>
          <dt>Yang saya kerjakan</dt>
          <dd>
            <ul>
              {study.mine.map(m => (
                <li key={m}>{m}</li>
              ))}
            </ul>
          </dd>
        </div>
        <div>
          <dt>Hasil tim</dt>
          <dd>{study.team}</dd>
        </div>
        {study.layout.map(l => (
          <div key={l.screen}>
            <dt>Layout · {l.screen}</dt>
            <dd>{l.text}</dd>
          </div>
        ))}
      </dl>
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

function DetailDialog({ project, src, onClose }: { project: Project | null; src?: string; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog || !project) return;
    const focused = document.activeElement as HTMLElement | null;
    opener.current = focused?.closest('.work') && !dialog.contains(focused) ? focused : null;
    dialog.showModal();
    dialog.scrollTop = 0;
    dialog.querySelector<HTMLElement>('.detail__close')?.focus();
    lenis?.stop();
    return () => {
      lenis?.start();
      if (dialog.open) dialog.close();
      // Dibuka lewat URL: belum ada tombol pembuka, jadi pakai "Buka detail" milik karya itu.
      const back = opener.current?.isConnected
        ? opener.current
        : [...document.querySelectorAll<HTMLElement>('.work .cta')].find(el => el.textContent?.endsWith(project.title));
      back?.focus({ preventScroll: true });
    };
  }, [project]);

  return (
    <dialog
      ref={ref}
      className="detail"
      aria-labelledby="detail-title"
      data-lenis-prevent
      onCancel={e => {
        e.preventDefault();
        onClose();
      }}
      // Cadangan bila browser menutup sendiri; event close yang telat saat dialog sudah dibuka lagi diabaikan.
      onClose={() => project && !ref.current?.open && onClose()}
      onClick={e => e.target === e.currentTarget && onClose()}
    >
      {project && (
        <div className="detail__inner">
          <button className="detail__close" type="button" onClick={onClose}>
            Kembali ke karya <span aria-hidden="true">×</span>
          </button>
          <h3 id="detail-title" className="detail__title">
            {project.title}
          </h3>
          {project.summary && <p>{project.summary}</p>}
          {project.purpose && (
            <p>
              <strong>Tujuan:</strong> {project.purpose}
            </p>
          )}
          <p>
            <strong>Periode:</strong> {project.period}
          </p>
          {project.caseStudy ? (
            <Case study={project.caseStudy} />
          ) : (
            <>
              <div className="detail__shots">
                {src && <img className="detail__img" src={src} alt={project.alt || `Tampilan ${project.title}`} />}
                {project.mobileImage && (
                  <img className="detail__img detail__img--mobile" src={project.mobileImage} alt={`${project.title} di ponsel`} />
                )}
              </div>
              <p>
                <strong>Kontribusi saya:</strong> {project.contribution}
              </p>
            </>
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
          <p className="muted">{project.team}</p>
          <ProjectLinks project={project} />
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
  detail,
  onOpen,
  onClose,
}: {
  active: number;
  onActive: (index: number) => void;
  srcs: string[] | null;
  reduced: boolean;
  detail: Project | null;
  onOpen: (project: Project) => void;
  onClose: () => void;
}) {
  const carousel = useRef<CircularCarouselHandle>(null);
  const shown = useRef(active); // indeks yang sedang di depan carousel
  const phone = useMediaQuery('(max-width: 640px)');
  const staticStage = phone || reduced;
  const project = projects[active];
  const alt = (p: Project) => p.alt || `Sampul ${p.title}`;
  const step = (d: number) => onActive((active + d + projects.length) % projects.length);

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
              onItemClick={(_, i) => i === active && onOpen(projects[i])}
            />
          ))}
      </div>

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
              className="cta cta--small cta--arrow"
              onClick={e => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                e.preventDefault();
                onOpen(project);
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

      <DetailDialog project={detail} src={detail ? detail.image || srcs?.[projects.indexOf(detail)] : undefined} onClose={onClose} />
    </div>
  );
}
