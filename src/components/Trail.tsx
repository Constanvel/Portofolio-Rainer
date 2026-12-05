import type { Learning } from '../content';

/** Daftar bertanggal di Tentang, dipakai Jejak belajar dan Pencapaian. */
export default function Trail({ id, title, items }: { id: string; title: string; items: Learning[] }) {
  return (
    <section className="trail" aria-labelledby={id}>
      <h3 id={id} className="eyebrow">
        {title}
      </h3>
      <ol className="trail__list">
        {items.map(l => (
          <li key={l.title}>
            <p className="trail__date">{l.date}</p>
            <div>
              <p className="trail__title">{l.title}</p>
              <p className="trail__org">{l.org}</p>
              <p className="trail__concrete">{l.concrete}</p>
              {l.cert && (
                <a className="trail__cert" href={l.cert.href} target="_blank" rel="noopener noreferrer">
                  {l.cert.label} <span aria-hidden="true">↗</span>
                  <span className="sr-only"> (tab baru)</span>
                </a>
              )}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
