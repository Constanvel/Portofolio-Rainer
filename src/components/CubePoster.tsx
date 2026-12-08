import { archive, contacts, identity, isValidLink, projects } from '../content';
import type { FaceId } from '../faces';

interface CubePosterProps {
  face: FaceId;
  hidden: boolean;
  fallbackMode: boolean;
}

/**
 * Poster studio dengan framing sepadan kubus 3D.
 * Tampil seketika saat WebGL dimuat dan menjadi fallback penuh yang tetap interaktif bila WebGL gagal.
 */
export default function CubePoster({ face, hidden, fallbackMode }: CubePosterProps) {
  const schoolTour = projects[0];
  const sagara = projects[2];
  const email = contacts.find(c => c.href.startsWith('mailto:') && isValidLink(c.href));
  const github = contacts.find(c => c.href.includes('github.com') && isValidLink(c.href));

  return (
    <div
      className={`poster${hidden ? ' poster--hidden' : ''}${fallbackMode ? ' poster--fallback' : ''}`}
      aria-hidden={hidden || undefined}
      data-poster-face={face}
    >
      <div className="poster__cube">
        <div className="poster__bezel">
          <span className="poster__bolt poster__bolt--tl" aria-hidden="true" />
          <span className="poster__bolt poster__bolt--tr" aria-hidden="true" />
          <span className="poster__bolt poster__bolt--bl" aria-hidden="true" />
          <span className="poster__bolt poster__bolt--br" aria-hidden="true" />

          <div className="poster__well">
            {face === 'front' && (
              <div className="poster__school">
                <img
                  className="poster__school-img"
                  src={schoolTour.image}
                  alt={schoolTour.alt || 'School Tour SMK Telkom Purwokerto'}
                />
              </div>
            )}

            {face === 'right' && (
              <div className="poster__ticket">
                <div className="poster__ticket-band" />
                <div className="poster__ticket-body">
                  <div className="poster__ticket-head">
                    <span className="poster__ticket-brand">HyTrack</span>
                    <span className="poster__ticket-badge">Contoh anonim</span>
                  </div>
                  <p className="poster__ticket-code">B-014</p>
                  <div className="poster__ticket-rule" />
                  <div className="poster__ticket-callout">
                    <strong>Berangkat sebelum 12.20</strong>
                    <span>Check-in paling lambat 12.45</span>
                  </div>
                </div>
                <div className="poster__ticket-band" />
              </div>
            )}

            {face === 'left' && (
              <div className="poster__sagara">
                <img
                  className="poster__sagara-img"
                  src={sagara.image}
                  alt={sagara.alt || 'SAGARA Rumah Sunat Modern'}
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
              <div className="poster__top">
                <span className="poster__monogram" aria-hidden="true">
                  R
                </span>
                <span className="poster__micro">Tentang · {identity.name}</span>
              </div>
            )}

            {face === 'bottom' && (
              <div className="poster__plate">
                <span className="poster__plate-kicker">Arsip Enam Sisi · Kontak</span>
                <strong className="poster__plate-name">{identity.fullName}</strong>
                <span className="poster__plate-role">Frontend developer · Purwokerto</span>
                <div className="poster__plate-rule" />
                {email && <span className="poster__plate-line">{email.value}</span>}
                {github && <span className="poster__plate-line poster__plate-line--muted">{github.value}</span>}
              </div>
            )}
          </div>
        </div>
        <div className="poster__shadow" aria-hidden="true" />
      </div>

      {fallbackMode && (
        <p className="poster__notice" role="status">
          Mode pratinjau statis aktif — pakai tombol arah atau Indeks karya untuk menelusuri keenam sisi.
        </p>
      )}
    </div>
  );
}
