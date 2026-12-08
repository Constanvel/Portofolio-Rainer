import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { HugeiconsIcon } from '@hugeicons/react';
import {
  GithubIcon,
  Home01Icon,
  Layers01Icon,
  Mail01Icon,
  PanelLeftIcon,
  User02Icon,
} from '@hugeicons/core-free-icons';
import Archive from './components/Archive';
import CertificatePreview from './components/CertificatePreview';
import ContactIcon from './components/ContactIcon';
import ExternalIcon from './components/ExternalIcon';
import TechIcon from './components/TechIcon';
import Trail from './components/Trail';
import HelixRibbonHero, { type HelixProject } from '@/components/ui/helix-ribbon-hero';
import { GradientWave } from '@/components/ui/gradient-wave';
import {
  GlassSidebar,
  GlassSidebarFooter,
  GlassSidebarGroup,
  GlassSidebarHeader,
  GlassSidebarItem,
  GlassSidebarToggle,
} from '@/components/ui/glass-sidebar';
import { LiquidGlass } from '@/components/ui/glass-sidebar-utils/liquid-glass';
import { cn } from '@/lib/utils';
import { captureOrigin, DetailDialog, type OriginSnapshot } from './components/Work';
import {
  achievements,
  archive,
  contacts,
  identity,
  isValidLink,
  learning,
  projects,
  skills,
  slug,
  type Project,
} from './content';
import { useCovers } from './covers';
import { useCertRoute, useDetailRoute } from './detail';
import { useAnchorLinks, useMediaQuery, useReducedMotion } from './motion';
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

type SectionId = 'beranda' | 'karya' | 'tentang' | 'kontak';

const ALL_WORKS = [...projects, ...archive];

const HELIX_PROJECTS: HelixProject[] = [
  { src: '/works/smk-school-tour.webp', title: 'School Tour — SMK Telkom', slug: 'smk-telkom-purwokerto' },
  { src: '/works/hytrack-antrean.webp', title: 'HyTrack', slug: 'hytrack' },
  { src: '/works/sagara.webp', title: 'SAGARA Rumah Sunat', slug: 'sagara' },
  { src: '/works/smk-beranda.webp', title: 'SMK Telkom Beranda', slug: 'smk-telkom-purwokerto' },
  { src: '/experiments/artvault.webp', title: 'Artvault', slug: 'artvault' },
  { src: '/experiments/ai-text-summarizer.webp', title: 'AI Text Summarizer', slug: 'ai-text-summarizer' },
  { src: '/experiments/uang-jajan-tracker.webp', title: 'Uang Jajan Tracker', slug: 'uang-jajan-tracker' },
  { src: '/works/smk-school-tour-mobile.webp', title: 'School Tour Mobile', slug: 'smk-telkom-purwokerto' },
  { src: '/works/hytrack-antrean-mobile.webp', title: 'HyTrack Mobile', slug: 'hytrack' },
  { src: '/works/sagara-mobile.webp', title: 'SAGARA Mobile', slug: 'sagara' },
  { src: '/works/smk-school-tour.webp', title: 'School Tour', slug: 'smk-telkom-purwokerto' },
  { src: '/works/hytrack-antrean.webp', title: 'HyTrack Tiket', slug: 'hytrack' },
];

function ArrowIcon({ direction = 'right' }: { direction?: 'right' | 'down' }) {
  return (
    <svg
      className={`btn__arrow${direction === 'down' ? ' btn__arrow--down' : ''}`}
      width="14"
      height="14"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
    >
      {direction === 'down' ? (
        <path
          d="M8 3.25v9.5m0 0-3.75-3.75M8 12.75l3.75-3.75"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ) : (
        <path
          d="M3.25 8h9.5m0 0L9 4.25M12.75 8 9 11.75"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
    </svg>
  );
}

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
  const isMobile = useMediaQuery('(max-width: 959px)');
  useAnchorLinks(reduced);
  const srcs = useCovers(projects);
  const route = useDetailRoute();
  const certRoute = useCertRoute();

  const [activeSection, setActiveSection] = useState<SectionId>('beranda');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const detailOriginRef = useRef<OriginSnapshot | null>(null);
  const certReturnRef = useRef<{ scrollY: number; slug: string } | null>(null);
  const restoreCertRef = useRef(false);
  const wasCertActive = useRef(certRoute.active);

  // Tutup drawer mobile saat beralih ke desktop atau saat tombol Escape ditekan
  useEffect(() => {
    if (!isMobile) setMobileNavOpen(false);
  }, [isMobile]);

  useEffect(() => {
    if (!mobileNavOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileNavOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileNavOpen]);

  // Sinkronkan indikator aktif sidebar berdasarkan posisi scroll (Beranda -> Karya -> Tentang -> Kontak)
  useEffect(() => {
    if (certRoute.active) return;

    const updateActive = () => {
      const marker = window.innerHeight * 0.35;
      const nearBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 48;
      if (nearBottom) {
        setActiveSection('kontak');
        return;
      }

      const karyaEl = document.getElementById('karya');
      const tentangEl = document.getElementById('tentang');
      const kontakEl = document.getElementById('kontak');

      if (kontakEl && kontakEl.getBoundingClientRect().top <= marker) {
        setActiveSection('kontak');
      } else if (tentangEl && tentangEl.getBoundingClientRect().top <= marker) {
        setActiveSection('tentang');
      } else if (karyaEl && karyaEl.getBoundingClientRect().top <= marker) {
        setActiveSection('karya');
      } else {
        setActiveSection('beranda');
      }
    };

    updateActive();
    window.addEventListener('scroll', updateActive, { passive: true });
    window.addEventListener('resize', updateActive, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateActive);
      window.removeEventListener('resize', updateActive);
    };
  }, [certRoute.active]);

  // Pulihkan posisi scroll dan fokus tautan sertifikat saat kembali dari preview sertifikat
  useLayoutEffect(() => {
    if (wasCertActive.current && !certRoute.active) {
      restoreCertRef.current = true;
    }
    wasCertActive.current = certRoute.active;
  }, [certRoute.active]);

  useLayoutEffect(() => {
    if (certRoute.active || !restoreCertRef.current) return;
    restoreCertRef.current = false;
    const saved = certReturnRef.current;
    certReturnRef.current = null;
    if (!saved) return;
    const restore = () => {
      window.scrollTo(0, saved.scrollY);
      document.querySelector<HTMLElement>(`a.trail__cert[data-cert="${saved.slug}"]`)?.focus({ preventScroll: true });
    };
    restore();
    requestAnimationFrame(restore);
  }, [certRoute.active]);

  // Sinkronkan title, meta description, canonical, dan Open Graph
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

  const openDetail = (targetProject: Project, trigger?: HTMLElement | null) => {
    detailOriginRef.current = captureOrigin(targetProject, trigger);
    route.open(slug(targetProject));
  };

  const openDetailBySlug = (targetSlug: string, trigger?: HTMLElement | null) => {
    const target = ALL_WORKS.find(w => slug(w) === targetSlug);
    if (!target) return;
    openDetail(target, trigger);
  };

  const openCert = (href: string) => {
    certReturnRef.current = { scrollY: window.scrollY, slug: certSlug(href) };
    certRoute.open(href);
    window.scrollTo(0, 0);
  };

  const navigateToSection = (id: SectionId) => {
    setMobileNavOpen(false);
    certReturnRef.current = null;
    if (certRoute.active) certRoute.close();
    if (route.detail) route.close();

    const scrollToTarget = () => {
      if (id === 'beranda') {
        window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
        history.replaceState(null, '', '/');
        return;
      }
      const target = document.getElementById(id);
      if (target) {
        target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
        target.focus({ preventScroll: true });
        history.replaceState(null, '', `/#${id}`);
      }
    };

    if (certRoute.active || route.detail) {
      requestAnimationFrame(scrollToTarget);
    } else {
      scrollToTarget();
    }
  };

  const verifiedLinks = contacts.filter(c => c.value && isValidLink(c.href));
  const email = verifiedLinks.find(c => c.href.startsWith('mailto:'));
  const github = verifiedLinks.find(c => c.href.includes('github.com'));
  const external = (href: string) => (href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {});

  const featuredProjects = projects.filter(p => Boolean(p.image));
  const effectiveCollapsed = isMobile ? false : sidebarCollapsed;

  return (
    <>
      <a className="skip" href="#konten">
        Langsung ke konten
      </a>

      {/* Tombol pembuka sidebar tunggal pada layar ponsel/tablet */}
      {!mobileNavOpen && (
        <LiquidGlass asChild variant="frosted" className="sidebar-mobile-trigger">
          <button
            type="button"
            aria-label="Buka navigasi portofolio"
            aria-expanded={mobileNavOpen}
            onClick={() => setMobileNavOpen(true)}
          >
            <HugeiconsIcon icon={PanelLeftIcon} size={18} />
          </button>
        </LiquidGlass>
      )}

      {mobileNavOpen && (
        <button
          type="button"
          className="sidebar-backdrop"
          aria-label="Tutup navigasi"
          onClick={() => setMobileNavOpen(false)}
        />
      )}

      {/* Satu-satunya sidebar navigasi portofolio (GlassSidebar) */}
      <div className={cn('sidebar-dock', mobileNavOpen && 'sidebar-dock--open')}>
        <GlassSidebar
          aria-label="Navigasi portofolio"
          collapsed={effectiveCollapsed}
          onCollapsedChange={next => {
            if (isMobile) setMobileNavOpen(false);
            else setSidebarCollapsed(next);
          }}
        >
          <GlassSidebarHeader>
            <GlassSidebarToggle />
            {!effectiveCollapsed && (
              <div className="sidebar-brand">
                <span className="sidebar-brand__name">{identity.name}</span>
                <span className="sidebar-brand__role">Frontend Dev</span>
              </div>
            )}
          </GlassSidebarHeader>

          <GlassSidebarGroup label="Navigasi">
            <GlassSidebarItem
              type="button"
              icon={<HugeiconsIcon icon={Home01Icon} />}
              active={!certRoute.active && !route.detail && activeSection === 'beranda'}
              onClick={() => navigateToSection('beranda')}
            >
              Beranda
            </GlassSidebarItem>
            <GlassSidebarItem
              type="button"
              icon={<HugeiconsIcon icon={Layers01Icon} />}
              badge={ALL_WORKS.length}
              active={!certRoute.active && (Boolean(route.detail) || activeSection === 'karya')}
              onClick={() => navigateToSection('karya')}
            >
              Karya
            </GlassSidebarItem>
            <GlassSidebarItem
              type="button"
              icon={<HugeiconsIcon icon={User02Icon} />}
              active={certRoute.active || (!route.detail && activeSection === 'tentang')}
              onClick={() => navigateToSection('tentang')}
            >
              Tentang
            </GlassSidebarItem>
            <GlassSidebarItem
              type="button"
              icon={<HugeiconsIcon icon={Mail01Icon} />}
              active={!certRoute.active && !route.detail && activeSection === 'kontak'}
              onClick={() => navigateToSection('kontak')}
            >
              Kontak
            </GlassSidebarItem>
          </GlassSidebarGroup>

          <GlassSidebarFooter>
            {github && (
              <GlassSidebarItem
                asChild
                icon={<HugeiconsIcon icon={GithubIcon} />}
                title={effectiveCollapsed ? 'GitHub' : undefined}
              >
                <a href={github.href} {...external(github.href)}>
                  <span className={cn('flex-1 truncate', effectiveCollapsed && 'hidden')}>GitHub</span>
                </a>
              </GlassSidebarItem>
            )}
            {email && (
              <GlassSidebarItem
                asChild
                icon={<HugeiconsIcon icon={Mail01Icon} />}
                title={effectiveCollapsed ? 'Kirim email' : undefined}
              >
                <a href={email.href}>
                  <span className={cn('flex-1 truncate', effectiveCollapsed && 'hidden')}>Kirim email</span>
                </a>
              </GlassSidebarItem>
            )}
          </GlassSidebarFooter>
        </GlassSidebar>
      </div>

      <div className={cn('app-shell', sidebarCollapsed && 'app-shell--collapsed')}>
        {!certRoute.active && (
          <HelixRibbonHero
            className="rainer-helix"
            height="100svh"
            screens={4}
            showNav={false}
            headlineStyle="clean"
            greeting="Constantine Rainer"
            name="Simanjuntak"
            portrait={null}
            projects={HELIX_PROJECTS}
            brand={identity.name}
            count={`Frontend Developer · ${ALL_WORKS.length} Karya`}
            bio="Siswa PPLG & Frontend Developer — membangun School Tour SMK Telkom Purwokerto, HyTrack, dan SAGARA."
            scrollHint="Gulir untuk lihat karya ↓"
            background="#101114"
            foreground="#f2f3f5"
            heroForeground="#0b101b"
            backdrop={<GradientWave isPlaying={!reduced} className="scale-[1.16]" />}
            bottomFade
            fontHref={null}
            onSelectProject={(project, _index, el) => {
              if (project.slug) openDetailBySlug(project.slug, el);
            }}
          />
        )}

        <main id="konten" tabIndex={-1} className="page app-shell__body">
        {certRoute.active ? (
          <div className="container cert-shell">
            <CertificatePreview item={certRoute.item} onBack={certRoute.close} />
          </div>
        ) : (
          <div className="container">
            {/* Karya pilihan tersusun vertikal satu per satu */}
            <section id="karya" tabIndex={-1} className="section works" aria-labelledby="karya-title">
              <header className="section__head">
                <p className="eyebrow">Karya pilihan</p>
                <h2 id="karya-title" className="section__title">
                  Studi kasus utama
                </h2>
              </header>

              <div className="project-list">
                {featuredProjects.map((project, index) => {
                  const id = slug(project);
                  const imgSrc = project.image || srcs?.[index] || '';
                  const displayTitle = index === 0 ? 'School Tour — SMK Telkom Purwokerto' : project.title;

                  return (
                    <article key={project.title} className="project-row">
                      <a
                        href={projectPath(project)}
                        className="project-media work-media"
                        tabIndex={-1}
                        aria-hidden="true"
                        onClick={e => {
                          if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                          e.preventDefault();
                          openDetail(project, e.currentTarget);
                        }}
                      >
                        <img
                          src={imgSrc}
                          alt=""
                          loading={index === 0 ? 'eager' : 'lazy'}
                          data-project-thumb={id}
                        />
                      </a>

                      <div className="project-body">
                        <p className="project-meta">
                          <span className="project-meta__index">0{index + 1}</span>
                          {project.roleTag && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span>{project.roleTag}</span>
                            </>
                          )}
                          <span aria-hidden="true">·</span>
                          <span>{project.period}</span>
                        </p>

                        <h3 className="project-title">{displayTitle}</h3>
                        <p className="project-summary">{project.summary}</p>

                        <div className="project-contrib">
                          <span className="label">Kontribusi</span>
                          <p>{project.contribution}</p>
                        </div>

                        {project.tags && (
                          <p className="project-stack" aria-label={`Teknologi ${project.title}`}>
                            {project.tags.join(' · ')}
                          </p>
                        )}

                        <div className="project-actions">
                          <a
                            href={projectPath(project)}
                            data-project-cta={id}
                            className="btn btn--primary"
                            onClick={e => {
                              if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                              e.preventDefault();
                              openDetail(project, e.currentTarget);
                            }}
                          >
                            <span>Buka studi kasus</span>
                            <ArrowIcon direction="right" />
                            <span className="sr-only"> {project.title}</span>
                          </a>

                          {isValidLink(project.demoUrl) && (
                            <a
                              href={project.demoUrl}
                              className="btn btn--glass"
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              <span>Demo</span>
                              <ExternalIcon />
                              <span className="sr-only"> {project.title} (tab baru)</span>
                            </a>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>

              <div className="works__archive">
                <Archive onOpen={openDetail} />
              </div>
            </section>

            {/* Tentang singkat dengan data pengalaman, keahlian, dan sertifikat terverifikasi */}
            <section id="tentang" tabIndex={-1} className="section about" aria-labelledby="tentang-title">
              <header className="section__head">
                <p className="eyebrow">Tentang</p>
                <h2 id="tentang-title" className="section__title">
                  “{identity.quote}”
                </h2>
              </header>

              <div className="about__lead">
                <p className="about__role">
                  {identity.fullName} · {identity.role}
                </p>
                <p className="about__text">{identity.about}</p>
              </div>

              <div className="skills">
                <h3 className="eyebrow">Teknologi &amp; penerapan</h3>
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
                          <span>Dipakai di:</span>{' '}
                          {k.works.map((w, i) => (
                            <span key={`${k.area}-${w.slug}`}>
                              {i > 0 && ', '}
                              <a
                                className="skills__work-link"
                                href={projectPath(w.slug)}
                                onClick={e => {
                                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                                  e.preventDefault();
                                  openDetailBySlug(w.slug, e.currentTarget);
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
              </div>

              <div className="about__trails">
                <Trail id="trail-title" title="Jejak belajar" items={learning} onOpenCert={openCert} />
                <Trail id="achievements-title" title="Pencapaian" items={achievements} onOpenCert={openCert} />
              </div>
            </section>

            {/* Kontak dengan tautan publik terverifikasi */}
            <section id="kontak" tabIndex={-1} className="section contact" aria-labelledby="kontak-title">
              <header className="section__head">
                <p className="eyebrow">Kontak</p>
                <h2 id="kontak-title" className="section__title contact__title">
                  Mari berbincang.
                </h2>
              </header>

              <p className="contact__lead">
                Punya ide proyek web atau ingin berkolaborasi untuk lomba? Kirim email atau lihat repositori publik saya.
              </p>

              <div className="contact__actions">
                {email && (
                  <a className="btn btn--primary" href={email.href}>
                    <span>Kirim email</span>
                    <ArrowIcon direction="right" />
                  </a>
                )}
                {github && (
                  <a className="btn btn--glass" href={github.href} {...external(github.href)}>
                    <span>GitHub</span>
                    <ExternalIcon />
                    <span className="sr-only"> (tab baru)</span>
                  </a>
                )}
              </div>

              {verifiedLinks.length > 0 && (
                <ul className="contact__list">
                  {verifiedLinks.map(c => (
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
              )}
            </section>
          </div>
        )}
      </main>

        <footer className="site-footer app-shell__body">
        <div className="container site-footer__inner">
          <span>{identity.fullName}</span>
          <span>Purwokerto · 2026</span>
        </div>
      </footer>
      </div>

      {!certRoute.active && (
        <DetailDialog
          project={route.detail}
          src={route.detail ? route.detail.image || srcs?.[projects.indexOf(route.detail)] : undefined}
          reduced={reduced}
          originRef={detailOriginRef}
          backLabel="Kembali"
          onClose={route.close}
        />
      )}
    </>
  );
}
