import { archive, type Project } from '../content';
import { projectPath } from '../seo';

/** Arsip karya: daftar ringkas di bawah carousel; informasi lengkap lewat "Buka detail". */
export default function Archive({ onOpen }: { onOpen: (project: Project) => void }) {
  return (
    <section className="archive" aria-labelledby="archive-title">
      <h3 id="archive-title" className="eyebrow">
        Arsip karya
      </h3>
      <ul className="archive__list">
        {archive.map(p => (
          <li key={p.title}>
            <img src={p.image} alt="" loading="lazy" />
            <div>
              <h4 className="archive__title">{p.title}</h4>
              <p className="archive__meta">
                {p.period} · {p.team}
              </p>
              <p className="archive__summary">{p.summary}</p>
              <a
                href={projectPath(p)}
                className="cta cta--ghost cta--small cta--arrow"
                onClick={e => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                  e.preventDefault();
                  onOpen(p);
                }}
              >
                Buka detail <span aria-hidden="true">→</span>
                <span className="sr-only"> {p.title}</span>
              </a>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
