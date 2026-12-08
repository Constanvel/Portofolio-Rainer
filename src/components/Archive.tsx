import { archive, slug, type Project } from '../content';
import { projectPath } from '../seo';

/** Arsip karya ringkas: daftar editorial bersih di bawah proyek pilihan tanpa panel bertumpuk. */
export default function Archive({ onOpen }: { onOpen: (project: Project, trigger?: HTMLElement | null) => void }) {
  return (
    <section className="archive" aria-labelledby="archive-title">
      <div className="archive__head">
        <h3 id="archive-title" className="chapter-code">
          Arsip karya
        </h3>
        <span className="archive__count">{archive.length} proyek lain</span>
      </div>
      <ul className="archive__list">
        {archive.map(p => {
          const id = slug(p);
          const phoneFrame = p.frame === 'phone';
          return (
            <li key={p.title} className="archive__item">
              <a
                href={projectPath(p)}
                className={`archive__thumb ${phoneFrame ? 'archive__thumb--phone' : ''}`.trim()}
                tabIndex={-1}
                aria-hidden="true"
                onClick={e => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                  e.preventDefault();
                  onOpen(p, e.currentTarget);
                }}
              >
                {phoneFrame ? (
                  <span className="archive__phone-shell">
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
                  </span>
                ) : (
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
                )}
              </a>

              <div className="archive__body">
                <div className="archive__top">
                  <h4 className="archive__title">{p.title}</h4>
                  <span className="archive__meta">
                    {p.period} · {p.team}
                  </span>
                </div>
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
