import Archive from './Archive';
import ExternalIcon from './ExternalIcon';
import FadeContent from './FadeContent/FadeContent';
import { isValidLink, slug, type Project } from '../content';
import { projectPath } from '../seo';

interface ProjectsFlowProps {
  hytrack: Project;
  sagara: Project;
  hytrackSrc: string;
  sagaraSrc: string;
  reduced: boolean;
  onOpen: (project: Project, trigger?: HTMLElement | null, section?: 'karya') => void;
}

/**
 * Bab Karya lanjutan setelah School Tour:
 * - HyTrack: komposisi asimetris dengan keputusan desain di kiri dan kombinasi layar desktop + ponsel di kanan.
 * - SAGARA: pelat visual lebar di atas dan spread editorial 2 kolom di bawah.
 * - Arsip karya ringkas di bawahnya dengan animasi masuk yang tenang.
 */
export default function ProjectsFlow({
  hytrack,
  sagara,
  hytrackSrc,
  sagaraSrc,
  reduced,
  onOpen,
}: ProjectsFlowProps) {
  const handleOpen = (e: React.MouseEvent<HTMLAnchorElement>, target: Project) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    onOpen(target, e.currentTarget, 'karya');
  };

  const hyId = slug(hytrack);
  const saId = slug(sagara);

  return (
    <section className="works-flow" aria-label="Karya pilihan lain dan arsip">
      {/* 02 / HyTrack — komposisi asimetris: keputusan desain & tiket pasien lintas layar */}
      <FadeContent reduced={reduced} duration={420} distance={12}>
        <article className="showcase showcase--hytrack" aria-labelledby="hytrack-title">
          <div className="showcase__copy">
            <p className="chapter-code">
              02 / {hytrack.title} · {hytrack.period}
            </p>
            <h3 id="hytrack-title" className="showcase__decision">
              {hytrack.decision?.heading || hytrack.title}
            </h3>
            <p className="showcase__body">
              Di layar Tiket kunjungan (<code>visit.tsx</code>), batas waktu ditarik keluar tepat di bawah nomor antrean{' '}
              <strong>B-014</strong> sebagai peringatan <em>“Berangkat sebelum 12.20”</em> dan batas{' '}
              <em>“Check-in paling lambat 12.45”</em>. Di halaman check-in, QR bertanda tangan HMAC selalu disertai
              nomor check-in manual (<code>HT-…</code>) sebagai cadangan.
            </p>
            <p className="showcase__contrib">
              <span className="showcase__contrib-label">Kontribusi dalam tim</span>
              {hytrack.contribution}
            </p>
            <div className="showcase__actions">
              <a
                href={projectPath(hytrack)}
                data-project-cta={hyId}
                className="cta cta--small cta--arrow"
                onClick={e => handleOpen(e, hytrack)}
              >
                Buka studi kasus <span aria-hidden="true">→</span>
                <span className="sr-only"> {hytrack.title}</span>
              </a>
              {isValidLink(hytrack.demoUrl) && (
                <a className="text-link" href={hytrack.demoUrl} target="_blank" rel="noopener noreferrer">
                  Lihat demo <ExternalIcon />
                  <span className="sr-only"> {hytrack.title} (tab baru)</span>
                </a>
              )}
            </div>
          </div>

          <div className="showcase__stage showcase__stage--dual">
            <a
              href={projectPath(hytrack)}
              className="showcase__frame showcase__frame--desktop"
              tabIndex={-1}
              aria-hidden="true"
              onClick={e => handleOpen(e, hytrack)}
            >
              <img src={hytrackSrc} alt="" data-project-thumb={hyId} loading="lazy" />
            </a>
            {hytrack.mobileImage && (
              <div className="showcase__phone" aria-hidden="true">
                <img src={hytrack.mobileImage} alt="" loading="lazy" />
              </div>
            )}
          </div>
        </article>
      </FadeContent>

      {/* 03 / SAGARA — pelat visual lebar di atas + spread editorial 2 kolom di bawah */}
      <FadeContent reduced={reduced} duration={420} distance={12}>
        <article className="showcase showcase--sagara" aria-labelledby="sagara-title">
          <div className="showcase__plate">
            <a
              href={projectPath(sagara)}
              className="showcase__frame showcase__frame--wide"
              tabIndex={-1}
              aria-hidden="true"
              onClick={e => handleOpen(e, sagara)}
            >
              <img src={sagaraSrc} alt="" data-project-thumb={saId} loading="lazy" />
            </a>
            {sagara.mobileImage && (
              <div className="showcase__mobile-side" aria-hidden="true">
                <img src={sagara.mobileImage} alt="" loading="lazy" />
              </div>
            )}
          </div>

          <div className="showcase__spread">
            <div className="showcase__spread-lead">
              <p className="chapter-code">
                03 / {sagara.shortTitle || sagara.title} · {sagara.period}
              </p>
              <h3 id="sagara-title" className="showcase__decision">
                {sagara.decision?.heading || sagara.title}
              </h3>
              <div className="showcase__actions">
                <a
                  href={projectPath(sagara)}
                  data-project-cta={saId}
                  className="cta cta--small cta--arrow"
                  onClick={e => handleOpen(e, sagara)}
                >
                  Buka studi kasus <span aria-hidden="true">→</span>
                  <span className="sr-only"> {sagara.title}</span>
                </a>
                {isValidLink(sagara.demoUrl) && (
                  <a className="text-link" href={sagara.demoUrl} target="_blank" rel="noopener noreferrer">
                    Lihat demo <ExternalIcon />
                    <span className="sr-only"> {sagara.title} (tab baru)</span>
                  </a>
                )}
              </div>
            </div>

            <div className="showcase__spread-detail">
              <p className="showcase__body">
                Setiap kartu di halaman <code>/layanan</code> memberi dua jalur tanpa perantara berbelit: mengetuk kartu
                membuka WhatsApp dengan pesan konsultasi yang sudah terisi sesuai kategori layanan, sedangkan tautan{' '}
                <em>“Daftar layanan”</em> meneruskan parameter <code>?layanan=…</code> ke formulir pendaftaran. Tombol
                konsultasi mengambang dapat ditutup dan diingat di <code>localStorage</code>, sementara tarif yang belum
                final diberi label jujur <em>“Konfirmasi admin”</em>.
              </p>
              <p className="showcase__contrib">
                <span className="showcase__contrib-label">Kontribusi dalam tim</span>
                {sagara.contribution}
              </p>
            </div>
          </div>
        </article>
      </FadeContent>

      {/* Arsip karya ringkas */}
      <FadeContent reduced={reduced} duration={420} distance={10}>
        <Archive onOpen={(p, trigger) => onOpen(p, trigger, 'karya')} />
      </FadeContent>
    </section>
  );
}
