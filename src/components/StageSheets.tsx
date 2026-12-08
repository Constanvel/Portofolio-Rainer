import { useEffect, useRef, type ReactNode } from 'react';
import {
  achievements,
  archive,
  contacts,
  identity,
  isValidLink,
  learning,
  projects,
  services,
  skills,
  slug,
  type Project,
} from '../content';
import { CUBE_FACES, type FaceId } from '../faces';
import { projectPath } from '../seo';
import Archive from './Archive';
import Closing from './Closing';
import ContactIcon from './ContactIcon';
import ExternalIcon from './ExternalIcon';
import TechIcon from './TechIcon';
import Trail from './Trail';

function ModalSheet({
  open,
  titleId,
  kicker,
  title,
  closeLabel = 'Kembali ke galeri',
  onClose,
  children,
}: {
  open: boolean;
  titleId: string;
  kicker: string;
  title: string;
  closeLabel?: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open) {
      if (!dialog.open) dialog.showModal();
      dialog.scrollTop = 0;
      dialog.querySelector<HTMLElement>('.sheet__close')?.focus({ preventScroll: true });
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open]);

  return (
    <dialog
      ref={ref}
      className="sheet"
      aria-labelledby={titleId}
      onCancel={e => {
        e.preventDefault();
        onClose();
      }}
      onClose={() => open && !ref.current?.open && onClose()}
      onClick={e => e.target === e.currentTarget && onClose()}
    >
      {open && (
        <div className="sheet__inner">
          <div className="sheet__bar">
            <div>
              <p className="sheet__kicker">{kicker}</p>
              <h2 id={titleId} className="sheet__title">
                {title}
              </h2>
            </div>
            <button type="button" className="sheet__close" onClick={onClose}>
              {closeLabel} <span aria-hidden="true">×</span>
            </button>
          </div>
          <div className="sheet__body">{children}</div>
        </div>
      )}
    </dialog>
  );
}

/**
 * Daftar HTML "Indeks karya" berisi tautan langsung ke semua proyek, arsip, profil, kontak,
 * serta pintasan ke keenam sisi kubus. Saat ditutup, sisi yang sedang dilihat tetap dipertahankan.
 */
export function IndexSheet({
  open,
  activeFace,
  onClose,
  onSelectFace,
  onOpenProject,
  onOpenSection,
}: {
  open: boolean;
  activeFace: FaceId;
  onClose: () => void;
  onSelectFace: (face: FaceId) => void;
  onOpenProject: (project: Project, trigger?: HTMLElement | null) => void;
  onOpenSection: (sheet: 'archive' | 'about' | 'contact') => void;
}) {
  const verifiedContacts = contacts.filter(c => c.value && isValidLink(c.href));

  return (
    <ModalSheet
      open={open}
      titleId="index-sheet-title"
      kicker="Galeri Spasial Rainer"
      title="Indeks karya"
      closeLabel="Tutup"
      onClose={onClose}
    >
      <div className="index-grid">
        <section className="index-section" aria-labelledby="idx-faces">
          <h3 id="idx-faces" className="eyebrow">
            Enam sisi kubus
          </h3>
          <ol className="index-faces">
            {CUBE_FACES.map(face => {
              const current = face.id === activeFace;
              return (
                <li key={face.id}>
                  <button
                    type="button"
                    className={`index-face-btn${current ? ' index-face-btn--active' : ''}`}
                    aria-current={current ? 'true' : undefined}
                    onClick={() => onSelectFace(face.id)}
                  >
                    <span className="index-face-btn__pos">
                      0{face.order + 1} · {face.positionLabel}
                    </span>
                    <span className="index-face-btn__title">{face.title}</span>
                    <span className="index-face-btn__ctx">{face.metaLabel}</span>
                  </button>
                </li>
              );
            })}
          </ol>
        </section>

        <section className="index-section" aria-labelledby="idx-featured">
          <h3 id="idx-featured" className="eyebrow">
            Studi kasus utama
          </h3>
          <ul className="index-links">
            {projects.map(p => (
              <li key={p.title}>
                <a
                  className="index-link"
                  href={projectPath(p)}
                  data-project-cta={slug(p)}
                  onClick={e => {
                    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                    e.preventDefault();
                    onOpenProject(p, e.currentTarget);
                  }}
                >
                  <div>
                    <span className="index-link__title">{p.title}</span>
                    <span className="index-link__meta">
                      {p.roleTag} · {p.period}
                    </span>
                  </div>
                  <span className="index-link__arrow" aria-hidden="true">
                    →
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </section>

        <section className="index-section" aria-labelledby="idx-archive">
          <h3 id="idx-archive" className="eyebrow">
            Arsip proyek eksplorasi
          </h3>
          <ul className="index-links">
            {archive.map(p => (
              <li key={p.title}>
                <a
                  className="index-link"
                  href={projectPath(p)}
                  data-project-cta={slug(p)}
                  onClick={e => {
                    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                    e.preventDefault();
                    onOpenProject(p, e.currentTarget);
                  }}
                >
                  <div>
                    <span className="index-link__title">{p.title}</span>
                    <span className="index-link__meta">
                      {p.period} · {p.team}
                    </span>
                  </div>
                  <span className="index-link__arrow" aria-hidden="true">
                    →
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </section>

        <section className="index-section" aria-labelledby="idx-sections">
          <h3 id="idx-sections" className="eyebrow">
            Profil &amp; kontak
          </h3>
          <div className="index-actions">
            <button type="button" className="index-action-btn" onClick={() => onOpenSection('about')}>
              <span>Tentang · Profil, keahlian &amp; sertifikat</span>
              <span aria-hidden="true">→</span>
            </button>
            <button type="button" className="index-action-btn" onClick={() => onOpenSection('archive')}>
              <span>Arsip lengkap ({archive.length} proyek)</span>
              <span aria-hidden="true">→</span>
            </button>
            <button type="button" className="index-action-btn" onClick={() => onOpenSection('contact')}>
              <span>Kontak &amp; layanan</span>
              <span aria-hidden="true">→</span>
            </button>
          </div>
          {verifiedContacts.length > 0 && (
            <ul className="index-channels">
              {verifiedContacts.map(c => (
                <li key={c.label}>
                  <a
                    href={c.href}
                    {...(c.href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                  >
                    <ContactIcon label={c.label} value={c.value} href={c.href} />
                    <span>{c.value}</span>
                    {c.href.startsWith('http') && <ExternalIcon />}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </ModalSheet>
  );
}

/** Panel Arsip lengkap dari sisi Belakang kubus. */
export function ArchiveSheet({
  open,
  onClose,
  onOpenProject,
}: {
  open: boolean;
  onClose: () => void;
  onOpenProject: (project: Project, trigger?: HTMLElement | null) => void;
}) {
  return (
    <ModalSheet
      open={open}
      titleId="archive-sheet-title"
      kicker="Sisi Belakang · 03 / 06"
      title="Arsip karya"
      onClose={onClose}
    >
      <p className="sheet__lead">
        Kumpulan eksplorasi produk, prototipe antarmuka, dan percobaan alat berbasis AI di luar tiga studi kasus utama.
      </p>
      <Archive onOpen={onOpenProject} />
    </ModalSheet>
  );
}

/** Panel Tentang dari sisi Atas kubus: kutipan, pengalaman terdokumentasi, keahlian, dan sertifikat. */
export function AboutSheet({
  open,
  onClose,
  onOpenProjectBySlug,
  onOpenCert,
}: {
  open: boolean;
  onClose: () => void;
  onOpenProjectBySlug: (projectSlug: string, trigger?: HTMLElement | null) => void;
  onOpenCert: (href: string) => void;
}) {
  return (
    <ModalSheet
      open={open}
      titleId="about-sheet-title"
      kicker="Sisi Atas · 05 / 06"
      title={`Tentang ${identity.name}`}
      onClose={onClose}
    >
      <div className="about">
        <div className="about__intro">
          <blockquote className="about__quote">
            <p>
              <span aria-hidden="true" className="about__mark">
                “
              </span>
              {identity.quote}
              <span aria-hidden="true" className="about__mark">
                ”
              </span>
            </p>
          </blockquote>
          <div className="about__copy">
            <p className="about__role">
              {identity.fullName} · {identity.role}
            </p>
            <p className="about__text">{identity.intro}</p>
            <p className="about__text">{identity.about}</p>
          </div>
        </div>

        <section className="skills" aria-labelledby="skills-title">
          <h3 id="skills-title" className="eyebrow">
            Teknologi dan karya terkait
          </h3>
          <dl className="skills__list">
            {skills.map(k => (
              <div key={k.area}>
                <dt>{k.area}</dt>
                <dd>
                  <ul className="skills__items">
                    {k.items.map(item => (
                      <li key={`${k.area}-${item.id}`} className="skills__item">
                        <TechIcon id={item.id} />
                        <span>{item.label}</span>
                      </li>
                    ))}
                  </ul>
                </dd>
                {k.tools && <dd className="skills__desc">{k.tools}</dd>}
                {k.works.length > 0 && (
                  <dd className="skills__example">
                    <span className="skills__example-label">Dipakai di:</span>{' '}
                    {k.works.map((w, i) => (
                      <span key={`${k.area}-${w.slug}`}>
                        {i > 0 && ', '}
                        <a
                          className="skills__work-link"
                          href={projectPath(w.slug)}
                          onClick={e => {
                            if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                            e.preventDefault();
                            onOpenProjectBySlug(w.slug, e.currentTarget);
                          }}
                        >
                          {w.label}
                        </a>
                        {w.note && <span className="skills__work-note"> ({w.note})</span>}
                      </span>
                    ))}
                  </dd>
                )}
              </div>
            ))}
          </dl>
        </section>

        <div className="about__trails">
          <Trail id="trail-title" title="Jejak belajar" items={learning} onOpenCert={onOpenCert} />
          <Trail id="achievements-title" title="Pencapaian" items={achievements} onOpenCert={onOpenCert} />
        </div>
      </div>
    </ModalSheet>
  );
}

/** Panel Kontak dari sisi Bawah kubus: saluran terverifikasi dan daftar bantuan. */
export function ContactSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const links = contacts.filter(c => c.value && isValidLink(c.href));
  const email = links.find(c => c.href.startsWith('mailto:'));
  const github = links.find(c => c.href.includes('github.com'));
  const external = (href: string) => (href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {});

  return (
    <ModalSheet
      open={open}
      titleId="contact-sheet-title"
      kicker="Sisi Bawah · 06 / 06"
      title="Kontak"
      onClose={onClose}
    >
      <div className="contact">
        <Closing />
        <p className="contact__lead">Punya ide proyek web atau ingin berkolaborasi untuk lomba? Kirim email, yuk.</p>

        {email || github ? (
          <>
            <div className="contact__actions">
              {email && (
                <a className="pill-cta" href={email.href}>
                  Kirim email <span aria-hidden="true">→</span>
                </a>
              )}
              {github && (
                <a className="pill-cta pill-cta--ghost" href={github.href} {...external(github.href)}>
                  Lihat GitHub <ExternalIcon />
                  <span className="sr-only"> (tab baru)</span>
                </a>
              )}
            </div>
            <ul className="contact__list">
              {links.map(c => (
                <li key={c.label}>
                  <span className="label contact__label">
                    <ContactIcon label={c.label} value={c.value} href={c.href} />
                    <span>{c.label}</span>
                  </span>
                  <a className="contact__value" href={c.href} {...external(c.href)}>
                    {c.value}
                    {c.href.startsWith('http') && <span className="sr-only"> (tab baru)</span>}
                  </a>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <p className="muted contact__empty">Detail kontak profesional sedang dilengkapi.</p>
        )}

        <section className="services" aria-labelledby="services-title">
          <h3 id="services-title" className="services__title">
            Bantuan yang saya tawarkan
          </h3>
          <dl className="services__list">
            {services.map(v => (
              <div key={v.name}>
                <dt>{v.name}</dt>
                <dd>{v.text}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
    </ModalSheet>
  );
}
