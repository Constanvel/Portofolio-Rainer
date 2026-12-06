import { useEffect, useRef, useState } from 'react';
import type { Learning } from '../content';
import ExternalIcon from './ExternalIcon';

interface CertificatePreviewProps {
  item: (Learning & { cert: NonNullable<Learning['cert']> }) | null;
  onBack: () => void;
}

/** Halaman preview sertifikat internal dengan dukungan rasio asli, mode Perbesar, dan fallback error. */
export default function CertificatePreview({ item, onBack }: CertificatePreviewProps) {
  const [zoomed, setZoomed] = useState(false);
  const [imgError, setImgError] = useState(false);
  const backRef = useRef<HTMLButtonElement>(null);
  const href = item?.cert.href ?? '';
  const isPdf = href.toLowerCase().endsWith('.pdf');

  useEffect(() => {
    setZoomed(false);
    setImgError(false);
    backRef.current?.focus({ preventScroll: true });
  }, [href]);

  useEffect(() => {
    if (!zoomed) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setZoomed(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [zoomed]);

  return (
    <article className="cert-preview" aria-labelledby="cert-title">
      <div className="cert-preview__top">
        <button ref={backRef} type="button" className="cta cta--ghost cta--small cta--back cert-preview__back" onClick={onBack}>
          <span aria-hidden="true">←</span> Kembali ke Tentang
        </button>
      </div>

      {!item ? (
        <div className="cert-preview__empty">
          <h1 id="cert-title" className="cert-preview__title">
            Sertifikat tidak ditemukan
          </h1>
          <p className="muted">Tautan sertifikat tidak tersedia atau alamatnya berubah.</p>
          <button type="button" className="cta cta--small" onClick={onBack}>
            <span aria-hidden="true">←</span> Kembali ke Tentang
          </button>
        </div>
      ) : (
        <>
          <header className="cert-preview__head">
            <div className="cert-preview__info">
              <p className="eyebrow">Sertifikat</p>
              <h1 id="cert-title" className="cert-preview__title">
                {item.title}
              </h1>
              <p className="cert-preview__meta">
                {item.date} · {item.org}
              </p>
              <p className="cert-preview__concrete">{item.concrete}</p>
            </div>
            {!imgError && (
              <button
                type="button"
                className="cta cta--small cert-preview__zoom"
                aria-pressed={zoomed}
                onClick={() => setZoomed(z => !z)}
              >
                {zoomed ? 'Perkecil' : 'Perbesar'}
              </button>
            )}
          </header>

          {imgError ? (
            <div className="cert-preview__empty" role="alert">
              <p className="muted">Gambar sertifikat gagal dimuat.</p>
              <button type="button" className="cta cta--small" onClick={onBack}>
                <span aria-hidden="true">←</span> Kembali ke Tentang
              </button>
            </div>
          ) : isPdf ? (
            <div className={`cert-preview__stage cert-preview__stage--pdf${zoomed ? ' cert-preview__stage--zoomed' : ''}`}>
              <iframe className="cert-preview__frame" src={item.cert.href} title={`Sertifikat ${item.title}`} />
            </div>
          ) : (
            <div
              className={`cert-preview__stage${zoomed ? ' cert-preview__stage--zoomed' : ''}`}
              onClick={() => zoomed && setZoomed(false)}
            >
              <img
                className="cert-preview__img"
                src={item.cert.href}
                alt={`Sertifikat ${item.title} (${item.org}, ${item.date})`}
                onError={() => setImgError(true)}
              />
            </div>
          )}

          {isPdf && (
            <p className="cert-preview__fallback">
              <a className="trail__cert" href={item.cert.href} target="_blank" rel="noopener noreferrer">
                Buka dokumen PDF <ExternalIcon />
                <span className="sr-only"> (tab baru)</span>
              </a>
            </p>
          )}
        </>
      )}
    </article>
  );
}
