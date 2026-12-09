import type { Learning } from '../content';
import { certPath, certSlug } from '../seo';

/** Daftar bertanggal di Tentang, dipakai Jejak belajar dan Pencapaian. */
export default function Trail({
  id,
  title,
  items,
  onOpenCert,
}: {
  id: string;
  title: string;
  items: Learning[];
  onOpenCert?: (href: string) => void;
}) {
  return (
    <section className="trail" aria-labelledby={id}>
      <h3 id={id} className="eyebrow">
        {title}
      </h3>
      <ol className="trail__list">
        {items.map(l => (
          <li key={l.title} className="trail__item">
            <span className="trail__node" aria-hidden="true" />
            <p className="trail__date">{l.date}</p>
            <div>
              <p className="trail__title">{l.title}</p>
              <p className="trail__org">{l.org}</p>
              <p className="trail__concrete">{l.concrete}</p>
              {l.cert && (
                <a
                  className="trail__cert"
                  href={certPath(l.cert.href)}
                  data-cert={certSlug(l.cert.href)}
                  onClick={e => {
                    if (!onOpenCert || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                    e.preventDefault();
                    onOpenCert(l.cert!.href);
                  }}
                >
                  Lihat sertifikat <span aria-hidden="true">→</span>
                </a>
              )}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
