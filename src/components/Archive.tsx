import { archive, slug, type Project } from '../content';
import { projectPath } from '../seo';

/** Arsip karya: daftar ringkas di bawah carousel; informasi lengkap lewat "Buka detail". */
export default function Archive({ onOpen }: { onOpen: (project: Project, trigger?: HTMLElement | null) => void }) {
  return (
    <section className="archive" aria-labelledby="archive-title">
      <h3 id="archive-title" className="eyebrow">
        Arsip karya
      </h3>
      <ul className="archive__list">
        {archive.map(p => {
          const id = slug(p);
          return (
            <li key={p.title}>
              <div className="archive__thumb">
                <img
                  src={p.image}
                  alt=""
                  loading="lazy"
                  data-project-thumb={id}
                  style={
                    p.crop
                      ? {
                          transform: `scale(${p.crop.scale})`,
                          transformOrigin: p.crop.origin,
                        }
                      : undefined
                  }
                />
              </div>
              <div>
                <h4 className="archive__title">{p.title}</h4>
                <p className="archive__meta">
                  {p.period} · {p.team}
                </p>
                <p className="archive__summary">{p.summary}</p>
                <a
                  href={projectPath(p)}
                  data-project-cta={id}
                  className="archive__link cta--arrow"
                  onClick={e => {
                    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                    e.preventDefault();
                    onOpen(p, e.currentTarget);
                  }}
                >
                  Buka detail <span aria-hidden="true">→</span>
                  <span className="sr-only"> {p.title}</span>
                </a>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
