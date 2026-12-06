import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import Stepper, { Step } from './components/Stepper/Stepper';
import Work, { captureOrigin, DetailDialog, type OriginSnapshot } from './components/Work';
import Closing from './components/Closing';
import ContactIcon from './components/ContactIcon';
import ExternalIcon from './components/ExternalIcon';
import TechIcon from './components/TechIcon';
import CertificatePreview from './components/CertificatePreview';
import FadeContent from './components/FadeContent/FadeContent';
import { FogField, useFitName } from './components/FogField';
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
import { useCertRoute, useDetailRoute } from './detail';
import { lenis, useAnchorLinks, useMediaQuery, useReducedMotion, useSmoothScroll } from './motion';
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

const TABS = ['Profil', 'Karya', 'Tentang', 'Kontak'];
const KARYA = 1;
const TENTANG = 2;
const KONTAK = 3;
const ALL_WORKS = [...projects, ...archive];

// Warna Stepper (inline var mengalahkan CSS kelas, jadi diberikan lewat prop style).
const TAB_THEME = {
  '--stepper-well': 'transparent',
  '--stepper-tile': '#2a2132',
  '--stepper-tile-edge': 'rgba(255, 255, 255, 0.1)',
  '--stepper-tile-highlight': 'rgba(255, 255, 255, 0.06)',
  '--stepper-tile-shadow': 'none',
  '--stepper-ink': '#f4f1f5',
  '--stepper-muted': 'rgba(244, 241, 245, 0.72)',
  '--stepper-faint': 'rgba(244, 241, 245, 0.28)',
  '--stepper-hover-fill': 'rgba(255, 255, 255, 0.04)',
} as CSSProperties;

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
  const finePointer = useMediaQuery('(hover: hover) and (pointer: fine)');
  const wideScreen = useMediaQuery('(min-width: 768px)');
  const desktopFog = finePointer && wideScreen;
  useSmoothScroll(finePointer && !reduced);
  useAnchorLinks(reduced);
  const nameRef = useFitName();
  const srcs = useCovers(projects);
  const route = useDetailRoute();
  const certRoute = useCertRoute();
  const featured = route.detail ? projects.indexOf(route.detail) : -1;
  const [tab, setTab] = useState(
    route.detail ? (route.fromTab === 0 ? 0 : KARYA) : certRoute.active ? TENTANG : 0
  );
  const [active, setActive] = useState(Math.max(featured, 0));
  const detailOriginRef = useRef<OriginSnapshot | null>(null);
  const certReturnRef = useRef<{ scrollY: number; slug: string } | null>(null);
  const restoreCertReturnRef = useRef(false);
  const wasCertActive = useRef(certRoute.active);

  // URL studi kasus: dari Profil tetap di Profil; dibuka langsung atau dari Karya membawa ke tab Karya dan proyeknya.
  useEffect(() => {
    if (!route.detail) return;
    if (route.fromTab === 0) {
      setTab(0);
      return;
    }
    if (route.fromTab === TENTANG) {
      setTab(TENTANG);
      return;
    }
    setTab(KARYA);
    if (featured >= 0) setActive(featured);
  }, [route.detail, route.fromTab, featured]);

  // Kembali dari preview sertifikat (tombol halaman atau Back browser) selalu memulihkan tab Tentang.
  useLayoutEffect(() => {
    if (wasCertActive.current && !certRoute.active) {
      document.body.style.minHeight = '';
      restoreCertReturnRef.current = true;
      setTab(TENTANG);
    }
    wasCertActive.current = certRoute.active;
  }, [certRoute.active]);

  // Pulihkan posisi scroll dan fokus tautan sertifikat sebelum frame pertama dirender agar tidak melompat.
  useLayoutEffect(() => {
    if (certRoute.active || tab !== TENTANG || !restoreCertReturnRef.current) return;
    restoreCertReturnRef.current = false;
    const saved = certReturnRef.current;
    certReturnRef.current = null;
    if (!saved) return;
    const restore = () => {
      if (lenis) {
        lenis.resize();
        lenis.scrollTo(saved.scrollY, { immediate: true });
      } else {
        window.scrollTo(0, saved.scrollY);
      }
      const link = document.querySelector<HTMLElement>(`a.trail__cert[data-cert="${saved.slug}"]`);
      link?.focus({ preventScroll: true });
    };
    restore();
    requestAnimationFrame(restore);
  }, [certRoute.active, tab]);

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
  const leadSrc = leadProject.image || srcs?.[0] || '';

  // Panel baru bisa lebih pendek; ruang ini mencegah browser menggeser posisi bar tab.
  const goTab = (index: number) => {
    document.body.style.minHeight = window.scrollY > 0 ? `${window.scrollY + window.innerHeight}px` : '';
    setTab(index);
  };

  const openWork = (index = active) => {
    const panel = document.getElementById('panel')!;
    if (panel.getBoundingClientRect().top < 0) {
      if (lenis) lenis.scrollTo(0, { immediate: true });
      else window.scrollTo(0, 0);
    }
    setActive(index);
    goTab(KARYA);
  };

  const openDetail = (targetProject: Project, trigger?: HTMLElement | null) => {
    detailOriginRef.current = captureOrigin(targetProject, trigger);
    route.open(slug(targetProject), tab);
  };

  const openDetailBySlug = (targetSlug: string, trigger?: HTMLElement | null) => {
    const target = ALL_WORKS.find(w => slug(w) === targetSlug);
    if (!target) return;
    openDetail(target, trigger);
  };

  const openCert = (href: string) => {
    document.body.style.minHeight = '';
    certReturnRef.current = { scrollY: window.scrollY, slug: certSlug(href) };
    certRoute.open(href);
    if (lenis) lenis.scrollTo(0, { immediate: true });
    else window.scrollTo(0, 0);
  };

  const detailBackLabel =
    route.fromTab === 0 ? 'Kembali ke profil' : route.fromTab === TENTANG ? 'Kembali ke tentang' : 'Kembali ke karya';

  return (
    <>
      <a className="skip" href="#panel">
        Langsung ke konten
      </a>
      <header className="masthead">
        <a
          href="/"
          className="masthead__brand"
          onClick={e => {
            if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
            e.preventDefault();
            if (certRoute.active) certRoute.close();
            if (route.detail) route.close();
            goTab(0);
          }}
        >
          <img className="masthead__mark" src="/ribbon-r.svg" alt="" width={22} height={27} />
          <span className="masthead__name masthead__name--full">{identity.fullName}</span>
          <span className="masthead__name masthead__name--short">{identity.name}</span>
        </a>
        <nav className="masthead__links" aria-label="Tautan cepat">
          {github && (
            <a className="masthead__link" href={github.href} {...external(github.href)}>
              GitHub <ExternalIcon />
              <span className="sr-only"> (tab baru)</span>
            </a>
          )}
          {email && (
            <a className="masthead__link masthead__link--accent" href={email.href}>
              Email
            </a>
          )}
        </nav>
      </header>

      <main id="panel" tabIndex={-1} className="page">
        {certRoute.active ? (
          <CertificatePreview item={certRoute.item} onBack={certRoute.close} />
        ) : (
          <Stepper
            className="panel"
            step={tab + 1}
            onStepChange={n => goTab(n - 1)}
            tabsLabel="Bagian portofolio"
            showFooter={false}
            frame={false}
            width="100%"
            radius={14}
            style={TAB_THEME}
          >
            <Step title={TABS[0]}>
              <div className="profile">
                <div className="profile__text">
                  <h1 ref={nameRef} className="profile__name">
                    {identity.name}.
                  </h1>
                  <p className="profile__focus">{identity.role}</p>
                  <p className="profile__intro">{identity.intro}</p>
                  <div className="profile__actions">
                    <button type="button" className="cta cta--arrow" onClick={() => openWork(0)}>
                      Lihat semua karya <span aria-hidden="true">→</span>
                    </button>
                    <button type="button" className="cta cta--ghost" onClick={() => goTab(KONTAK)}>
                      Kontak
                    </button>
                  </div>
                </div>

                <div className="profile__stage">
                  <FogField reduced={reduced} desktop={desktopFog} />
                  <figure className="hero-work">
                    <div className="hero-work__head">
                      <span className="hero-work__label">Karya utama</span>
                      {leadProject.roleTag && <span className="hero-work__role">{leadProject.roleTag}</span>}
                    </div>

                    <div className="hero-work__viewport">
                      <picture>
                        {leadProject.mobileImage && (
                          <source media="(max-width: 767px)" srcSet={leadProject.mobileImage} />
                        )}
                        <img
                          className="hero-work__img"
                          src={leadSrc}
                          alt={leadProject.alt || `Tampilan ${leadProject.title}`}
                          data-project-thumb={slug(leadProject)}
                        />
                      </picture>
                    </div>

                    <figcaption className="hero-work__foot">
                      <p className="hero-work__caption">{leadProject.heroCaption || leadProject.summary}</p>
                      <a
                        href={projectPath(leadProject)}
                        data-project-cta={slug(leadProject)}
                        className="hero-work__cta cta--arrow"
                        onClick={e => {
                          if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                          e.preventDefault();
                          openDetail(leadProject, e.currentTarget);
                        }}
                      >
                        Buka studi kasus <span aria-hidden="true">→</span>
                        <span className="sr-only"> {leadProject.title}</span>
                      </a>
                    </figcaption>
                  </figure>
                </div>
              </div>
            </Step>

            <Step title={TABS[1]}>
              <Work
                active={active}
                onActive={setActive}
                srcs={srcs}
                reduced={reduced}
                onOpen={openDetail}
              />
            </Step>

            <Step title={TABS[2]}>
              <div className="about">
                <h2 className="sr-only">Tentang</h2>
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
                <FadeContent reduced={reduced}>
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
                  </section>
                </FadeContent>
                <FadeContent reduced={reduced} delay={60}>
                  <div className="about__trails">
                    <Trail id="trail-title" title="Jejak belajar" items={learning} onOpenCert={openCert} />
                    <Trail id="achievements-title" title="Pencapaian" items={achievements} onOpenCert={openCert} />
                  </div>
                </FadeContent>
              </div>
            </Step>

            <Step title={TABS[3]}>
              <div className="contact">
                <Closing />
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
                <FadeContent reduced={reduced}>
                  <section className="services" aria-labelledby="services-title">
                    <h2 id="services-title" className="services__title">
                      Bantuan yang saya tawarkan
                    </h2>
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
              </div>
            </Step>
          </Stepper>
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
