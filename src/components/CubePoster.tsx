import { archive, contacts, identity, isValidLink, projects, slug } from '../content';
import type { FaceId } from '../faces';

interface CubePosterProps {
  face: FaceId;
  hidden: boolean;
  fallbackMode: boolean;
}

/**
 * Pratinjau keramik terang seketika saat 3D dimuat, sekaligus fallback HTML penuh bila WebGL tidak tersedia.
 * Pengunjung tetap dapat memilih dan membuka seluruh enam sisi lewat kontrol HTML & Indeks karya.
 */
export default function CubePoster({ face, hidden, fallbackMode }: CubePosterProps) {
  const schoolTour = projects[0];
  const hytrack = projects[1];
  const sagara = projects[2];
  const email = contacts.find(c => c.href.startsWith('mailto:') && isValidLink(c.href));
  const github = contacts.find(c => c.href.includes('github.com') && isValidLink(c.href));

  return (
    <div
      className={`poster${hidden ? ' poster--hidden' : ''}${fallbackMode ? ' poster--fallback' : ''}`}
      aria-hidden={hidden || undefined}
      data-poster-face={face}
    >
      <div className="poster__tile">
        <div className="poster__surface">
          {face === 'front' && (
            <div className="poster__media">
              <img
                className="poster__img poster__img--school"
                src={schoolTour.image}
                alt={schoolTour.alt || 'School Tour SMK Telkom Purwokerto'}
                data-project-thumb={fallbackMode ? slug(schoolTour) : undefined}
              />
            </div>
          )}

          {face === 'right' && (
            <div className="poster__ticket">
              <span className="poster__ticket-brand">HyTrack</span>
              <span className="poster__ticket-sub">Tiket antrean · contoh anonim</span>
              <p className="poster__ticket-code">B-014</p>
              <div className="poster__ticket-callout">
                <strong>Berangkat sebelum 12.20</strong>
                <span>Check-in paling lambat 12.45</span>
              </div>
              <img
                className="sr-only"
                src={hytrack.image}
                alt=""
                data-project-thumb={fallbackMode ? slug(hytrack) : undefined}
              />
            </div>
          )}

          {face === 'left' && (
            <div className="poster__media">
              <img
                className="poster__img poster__img--sagara"
                src={sagara.image}
                alt={sagara.alt || 'SAGARA Rumah Sunat Modern'}
                data-project-thumb={fallbackMode ? slug(sagara) : undefined}
              />
            </div>
          )}

          {face === 'back' && (
            <div className="poster__archive">
              {archive.slice(0, 4).map((item, i) => (
                <figure key={item.title} className="poster__sheet">
                  <img src={item.image} alt="" />
                  <figcaption>
                    <span>0{i + 1}</span> {item.title}
                  </figcaption>
                </figure>
              ))}
            </div>
          )}

          {face === 'top' && (
            <div className="poster__about">
              <span className="poster__kicker">05 · Tentang</span>
              <p className="poster__quote">“{identity.quote}”</p>
              <span className="poster__meta">{identity.fullName}</span>
              <span className="poster__meta poster__meta--muted">{identity.role}</span>
            </div>
          )}

          {face === 'bottom' && (
            <div className="poster__contact">
              <span className="poster__kicker">06 · Kontak</span>
              <p className="poster__quote">Mari berbincang.</p>
              {email && <span className="poster__meta">{email.value}</span>}
              {github && <span className="poster__meta poster__meta--accent">{github.value}</span>}
            </div>
          )}
        </div>
        <div className="poster__shadow" aria-hidden="true" />
      </div>

      {fallbackMode && (
        <p className="poster__notice" role="status">
          Mode pratinjau 2D aktif — gunakan tombol panah atau Indeks karya untuk menelusuri keenam sisi.
        </p>
      )}
    </div>
  );
}
