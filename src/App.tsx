import { useEffect, useLayoutEffect, useRef } from 'react';
import OpeningStory from './components/OpeningStory';
import ProjectsFlow from './components/ProjectsFlow';
import { captureOrigin, DetailDialog, type OriginSnapshot } from './components/Work';
import Closing from './components/Closing';
import ContactIcon from './components/ContactIcon';
import ExternalIcon from './components/ExternalIcon';
import TechIcon from './components/TechIcon';
import CertificatePreview from './components/CertificatePreview';
import FadeContent from './components/FadeContent/FadeContent';
import Trail from './components/Trail';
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
} from './content';
import { useCovers } from './covers';
import { useCertRoute, useDetailRoute, type ReturnSection } from './detail';
import { useActiveSection, useAnchorLinks, useReducedMotion } from './motion';
import {
  absUrl,
  certMeta,
  certPath,
  certSlug,
  getSiteUrl,
  HOME_META,
  projectMeta,
  projectPath,
  SITE_NAME,
} from './seo';

const ALL_WORKS = [...projects, ...archive];
const NAV_SECTIONS = ['karya', 'tentang', 'kontak'] as const;

function setMetaTag(attr: 'name' | 'property', key: string, value: string | null) {
  let el = document.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!value) {
    el?.remove();
    return;
  }
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.content = value;
}

export default function App() {
  const reduced = useReducedMotion();
  useAnchorLinks(reduced);
  const activeSection = useActiveSection(NAV_SECTIONS);
  const srcs = useCovers(projects);
  const route = useDetailRoute();
  const certRoute = useCertRoute();

  const detailOriginRef = useRef<OriginSnapshot | null>(null);
  const certReturnRef = useRef<{ scrollY: number; slug: string } | null>(null);
  const restoreCertReturnRef = useRef(false);
  const wasCertActive = useRef(certRoute.active);
  const pendingAnchorRef = useRef<string | null>(null);
  const progressBarRef = useRef<HTMLSpanElement>(null);

  // Indikator garis progres scroll tipis di bawah header (GPU-composited scaleX, tanpa scroll hijacking).
  useEffect(() => {
    const bar = progressBarRef.current;
    if (!bar) return;
    if (reduced || certRoute.active) {
      bar.style.transform = 'scaleX(0)';
      return;
    }

    let raf = 0;
    const update = () => {
      raf = 0;
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const ratio = Math.min(1, Math.max(0, window.scrollY / max));
      bar.style.transform = `scaleX(${ratio.toFixed(4)})`;
    };
    const schedule = () => {
      if (!raf) raf = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, [reduced, certRoute.active]);

  // Kembali dari preview sertifikat (tombol halaman atau Back browser) memulihkan posisi scroll dan fokus Tentang.
  useLayoutEffect(() => {
    if (wasCertActive.current && !certRoute.active) {
      restoreCertReturnRef.current = true;
    }
    wasCertActive.current = certRoute.active;
  }, [certRoute.active]);

  useLayoutEffect(() => {
    if (certRoute.active || !restoreCertReturnRef.current) return;
    restoreCertReturnRef.current = false;

    const anchorId = pendingAnchorRef.current;
    pendingAnchorRef.current = null;
    if (anchorId) {
      certReturnRef.current = null;
      const target = anchorId === 'top' ? null : document.getElementById(anchorId);
      if (target) {
        target.scrollIntoView({ behavior: 'auto', block: 'start' });
        target.focus({ preventScroll: true });
      } else {
        window.scrollTo(0, 0);
      }
      return;
    }

    const saved = certReturnRef.current;
    certReturnRef.current = null;
    if (!saved) return;

    const restore = () => {
      window.scrollTo(0, saved.scrollY);
      const link = document.querySelector<HTMLElement>(`a.trail__cert[data-cert="${saved.slug}"]`);
      link?.focus({ preventScroll: true });
    };
    restore();
    requestAnimationFrame(restore);
  }, [certRoute.active]);

  // Sinkronkan title, meta description, canonical, dan Open Graph saat membuka/menutup detail proyek atau sertifikat.
  useEffect(() => {
    const meta = certRoute.active
      ? certMeta(certRoute.item)
      : route.detail
        ? projectMeta(route.detail)
        : HOME_META;
    document.title = meta.title;
    setMetaTag('name', 'description', meta.description);

    const siteUrl = getSiteUrl();
    const path = certRoute.active
      ? certRoute.item
        ? certPath(certRoute.item.cert.href)
        : location.pathname
      : route.detail
        ? projectPath(route.detail)
        : '/';
    const canonicalHref = siteUrl ? `${siteUrl}${path}` : null;
    const imageHref = absUrl(siteUrl, meta.image);

    const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (canonicalHref) {
      if (canonical) canonical.href = canonicalHref;
      else {
        const link = document.createElement('link');
        link.rel = 'canonical';
        link.href = canonicalHref;
        document.head.appendChild(link);
      }
    } else if (canonical) {
      canonical.remove();
    }

    setMetaTag('property', 'og:type', meta.type);
    setMetaTag('property', 'og:locale', 'id_ID');
    setMetaTag('property', 'og:site_name', SITE_NAME);
    setMetaTag('property', 'og:title', meta.title);
    setMetaTag('property', 'og:description', meta.description);
    setMetaTag('property', 'og:url', canonicalHref);
    setMetaTag('property', 'og:image', imageHref);
    setMetaTag('property', 'og:image:alt', imageHref ? meta.imageAlt : null);
    setMetaTag('name', 'twitter:card', 'summary_large_image');
    setMetaTag('name', 'twitter:title', meta.title);
    setMetaTag('name', 'twitter:description', meta.description);
    setMetaTag('name', 'twitter:image', imageHref);
  }, [route.detail, certRoute.active, certRoute.item]);

  const links = contacts.filter(c => c.value && isValidLink(c.href));
  const email = links.find(c => c.href.startsWith('mailto:'));
  const github = links.find(c => c.href.includes('github.com'));
  const external = (href: string) => (href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {});

  const leadProject = projects[0];
  const hytrackProject = projects[1];
  const sagaraProject = projects[2];

  const leadSrc = leadProject.image || srcs?.[0] || '';
  const hytrackSrc = hytrackProject.image || srcs?.[1] || '';
  const sagaraSrc = sagaraProject.image || srcs?.[2] || '';

  const openDetail = (targetProject: Project, trigger?: HTMLElement | null, section: ReturnSection = 'karya') => {
    detailOriginRef.current = captureOrigin(targetProject, trigger);
    route.open(slug(targetProject), section);
  };

  const openDetailBySlug = (targetSlug: string, trigger?: HTMLElement | null, section: ReturnSection = 'tentang') => {
    const target = ALL_WORKS.find(w => slug(w) === targetSlug);
    if (!target) return;
    openDetail(target, trigger, section);
  };

  const openCert = (href: string) => {
    certReturnRef.current = { scrollY: window.scrollY, slug: certSlug(href) };
    certRoute.open(href);
    window.scrollTo(0, 0);
  };

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, sectionId: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    if (route.detail) {
      e.preventDefault();
      route.close();
      requestAnimationFrame(() => {
        if (sectionId === 'top') window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
        else document.getElementById(sectionId)?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
      });
      return;
    }
    if (certRoute.active) {
      e.preventDefault();
      pendingAnchorRef.current = sectionId;
      certRoute.close();
    }
  };

  const detailBackLabel =
    route.fromSection === 'hero'
      ? 'Kembali ke beranda'
      : route.fromSection === 'tentang'
        ? 'Kembali ke tentang'
        : 'Kembali ke karya';

  return (
    <>
      <a className="skip" href="#panel">
        Langsung ke konten
      </a>

      <header className="masthead">
        <div className="masthead__inner">
          <a href="#top" className="masthead__brand" onClick={e => handleNavClick(e, 'top')}>
            <img className="masthead__mark" src="/ribbon-r.svg" alt="" width={20} height={24} />
            <span className="masthead__name masthead__name--full">{identity.fullName}</span>
            <span className="masthead__name masthead__name--short">{identity.name}</span>
          </a>

          <nav className="masthead__nav" aria-label="Navigasi halaman">
            <a
              href="#karya"
              className="masthead__link"
              data-active={!certRoute.active && activeSection === 'karya' ? '' : undefined}
              onClick={e => handleNavClick(e, 'karya')}
            >
              Karya
            </a>
            <a
              href="#tentang"
              className="masthead__link"
              data-active={certRoute.active || activeSection === 'tentang' ? '' : undefined}
              onClick={e => handleNavClick(e, 'tentang')}
            >
              Tentang
            </a>
            <a
              href="#kontak"
              className="masthead__link"
              data-active={!certRoute.active && activeSection === 'kontak' ? '' : undefined}
              onClick={e => handleNavClick(e, 'kontak')}
            >
              Kontak
            </a>
            {github && (
              <a className="masthead__link masthead__link--ext" href={github.href} {...external(github.href)}>
                GitHub <ExternalIcon />
                <span className="sr-only"> (tab baru)</span>
              </a>
            )}
          </nav>
        </div>
        <span ref={progressBarRef} className="masthead__progress" aria-hidden="true" />
      </header>

      <main id="panel" tabIndex={-1} className="page">
        {certRoute.active ? (
          <div className="cert-shell">
            <CertificatePreview item={certRoute.item} onBack={certRoute.close} />
          </div>
        ) : (
          <>
            <OpeningStory project={leadProject} src={leadSrc} reduced={reduced} onOpen={openDetail} />

            <ProjectsFlow
              hytrack={hytrackProject}
              sagara={sagaraProject}
              hytrackSrc={hytrackSrc}
              sagaraSrc={sagaraSrc}
              reduced={reduced}
              onOpen={openDetail}
            />

            <section id="tentang" tabIndex={-1} className="chapter chapter--about" aria-labelledby="about-heading">
              <p id="about-heading" className="chapter-code">
                04 / Tentang
              </p>

              <FadeContent reduced={reduced} duration={420} distance={10}>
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
                  <p className="about__text">{identity.about}</p>
                </div>
              </FadeContent>

              <FadeContent reduced={reduced} duration={420} distance={10}>
                <section className="skills" aria-labelledby="skills-title">
                  <h2 id="skills-title" className="chapter-code">
                    Teknologi dan karya terkait
                  </h2>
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
                                    openDetailBySlug(w.slug, e.currentTarget, 'tentang');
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
              </FadeContent>

              <FadeContent reduced={reduced} duration={420} distance={10} delay={40}>
                <div className="about__trails">
                  <Trail id="trail-title" title="Jejak belajar" items={learning} onOpenCert={openCert} />
                  <Trail id="achievements-title" title="Pencapaian" items={achievements} onOpenCert={openCert} />
                </div>
              </FadeContent>
            </section>

            <section id="kontak" tabIndex={-1} className="chapter chapter--contact" aria-labelledby="contact-heading">
              <p className="chapter-code">05 / Kontak</p>
              <Closing id="contact-heading" />
              <p className="contact__lead">Punya ide proyek web atau ingin berkolaborasi untuk lomba? Kirim email, yuk.</p>

              {email || github ? (
                <>
                  <div className="contact__actions">
                    {email && (
                      <a className="cta cta--arrow" href={email.href}>
                        Kirim email <span aria-hidden="true">→</span>
                      </a>
                    )}
                    {github && (
                      <a className="cta cta--ghost cta--arrow" href={github.href} {...external(github.href)}>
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

              <FadeContent reduced={reduced} duration={420} distance={8}>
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
              </FadeContent>
            </section>

            <footer className="site-footer">
              <p className="site-footer__id">
                {identity.fullName} · SMK Telkom Purwokerto
              </p>
              <a className="site-footer__top" href="#top">
                Kembali ke atas <span aria-hidden="true">↑</span>
              </a>
            </footer>
          </>
        )}

        {!certRoute.active && (
          <DetailDialog
            project={route.detail}
            src={route.detail ? route.detail.image || srcs?.[projects.indexOf(route.detail)] : undefined}
            reduced={reduced}
            originRef={detailOriginRef}
            backLabel={detailBackLabel}
            onClose={route.close}
          />
        )}
      </main>
    </>
  );
}
