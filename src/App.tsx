import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import Stepper, { Step } from './components/Stepper/Stepper';
import Work, { captureOrigin, DetailDialog, pad, type OriginSnapshot } from './components/Work';
import Closing from './components/Closing';
import ContactIcon from './components/ContactIcon';
import TechIcon from './components/TechIcon';
import CertificatePreview from './components/CertificatePreview';
import SpotlightCard from './components/SpotlightCard/SpotlightCard';
import FadeContent from './components/FadeContent/FadeContent';
import { FogField, useFitName } from './components/FogField';
import Trail from './components/Trail';
import { achievements, contacts, identity, isValidLink, learning, projects, services, skills, slug, type Project } from './content';
import { useCovers } from './covers';
import { useCertRoute, useDetailRoute } from './detail';
import { lenis, useAnchorLinks, useMediaQuery, useReducedMotion, useSmoothScroll } from './motion';
import { certMeta, certPath, certSlug, getSiteUrl, HOME_META, projectMeta, projectPath } from './seo';

const TABS = ['Profil', 'Karya', 'Tentang', 'Kontak'];
const KARYA = 1;
const TENTANG = 2;
const KONTAK = 3;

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
  const [heroIndex, setHeroIndex] = useState(0);
  const heroSwitchRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const detailOriginRef = useRef<OriginSnapshot | null>(null);
  const certReturnRef = useRef<{ scrollY: number; slug: string } | null>(null);
  const restoreCertReturnRef = useRef(false);
  const wasCertActive = useRef(certRoute.active);

  // URL studi kasus: dari Profil tetap di Profil; dibuka langsung atau dari Karya membawa ke tab Karya dan proyeknya.
  useEffect(() => {
    if (!route.detail) return;
    if (route.fromTab === 0) {
      setTab(0);
      if (featured >= 0) setHeroIndex(featured);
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

  // Sinkronkan title, meta description, dan canonical saat membuka/menutup detail proyek atau preview sertifikat.
  useEffect(() => {
    const meta = certRoute.active
      ? certMeta(certRoute.item)
      : route.detail
        ? projectMeta(route.detail)
        : HOME_META;
    document.title = meta.title;
    const desc = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    if (desc) desc.content = meta.description;

    const siteUrl = getSiteUrl();
    const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (siteUrl) {
      const path = certRoute.active
        ? certRoute.item
          ? certPath(certRoute.item.cert.href)
          : location.pathname
        : route.detail
          ? projectPath(route.detail)
          : '/';
      const href = `${siteUrl}${path}`;
      if (canonical) canonical.href = href;
      else {
        const link = document.createElement('link');
        link.rel = 'canonical';
        link.href = href;
        document.head.appendChild(link);
      }
    } else if (canonical) {
      canonical.remove();
    }
  }, [route.detail, certRoute.active, certRoute.item]);

  const links = contacts.filter(c => c.value && isValidLink(c.href));
  const email = links.find(c => c.href.startsWith('mailto:'));
  const github = links.find(c => c.href.includes('github.com'));
  const external = (href: string) => (href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {});

  const heroProject = projects[heroIndex] ?? projects[0];
  const heroSrc = heroProject.image || srcs?.[heroIndex] || '';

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

  const openCert = (href: string) => {
    document.body.style.minHeight = '';
    certReturnRef.current = { scrollY: window.scrollY, slug: certSlug(href) };
    certRoute.open(href);
    if (lenis) lenis.scrollTo(0, { immediate: true });
    else window.scrollTo(0, 0);
  };

  const handleHeroSwitchKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    let next: number | null = null;
    if (e.key === 'ArrowRight') next = (i + 1) % projects.length;
    else if (e.key === 'ArrowLeft') next = (i - 1 + projects.length) % projects.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = projects.length - 1;
    if (next === null) return;
    e.preventDefault();
    setHeroIndex(next);
    heroSwitchRefs.current[next]?.focus();
  };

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
              GitHub <span aria-hidden="true">↗</span>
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
                <p className="profile__kicker">
                  <span className="profile__dot" aria-hidden="true" />
                  {identity.role}
                </p>
                <h1 ref={nameRef} className="profile__name">
                  {identity.name}.
                </h1>
                <p className="profile__focus">{identity.focus}</p>
                <p className="profile__intro">{identity.intro}</p>
                <div className="profile__actions">
                  <button type="button" className="cta cta--arrow" onClick={() => openWork(heroIndex)}>
                    Lihat karya <span aria-hidden="true">→</span>
                  </button>
                  <button type="button" className="cta cta--ghost" onClick={() => goTab(KONTAK)}>
                    Kontak
                  </button>
                </div>
                <ul className="profile__proof" aria-label="Ringkasan pencapaian">
                  <li>
                    <strong>820+</strong> commit web sekolah
                  </li>
                  <li>
                    <strong>Finalis</strong> UI/UX Sevent 9.0
                  </li>
                  <li>
                    <strong>3</strong> proyek produksi
                  </li>
                </ul>
              </div>

              <div className="profile__stage">
                <FogField reduced={reduced} desktop={desktopFog} />
                <div className="showcase-wrap">
                  <SpotlightCard className="showcase blueprint-frame">
                    <span className="bp-tick bp-tick--tl" aria-hidden="true" />
                    <span className="bp-tick bp-tick--tr" aria-hidden="true" />
                    <span className="bp-tick bp-tick--bl" aria-hidden="true" />
                    <span className="bp-tick bp-tick--br" aria-hidden="true" />

                    <div className="showcase__bar">
                      <span className="showcase__coord">
                        <span className="showcase__num">{pad(heroIndex + 1)}</span>
                        <span>{heroProject.indexLabel || heroProject.shortTitle || heroProject.title}</span>
                      </span>
                      {heroProject.metric && <span className="showcase__metric">{heroProject.metric}</span>}
                    </div>

                    <a
                      href={projectPath(heroProject)}
                      data-profile-preview={slug(heroProject)}
                      className="showcase__media"
                      onClick={e => {
                        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                        e.preventDefault();
                        openDetail(heroProject, e.currentTarget);
                      }}
                    >
                      <img
                        key={slug(heroProject)}
                        className="showcase__img"
                        src={heroSrc}
                        alt={heroProject.alt || `Tampilan ${heroProject.title}`}
                        data-project-thumb={slug(heroProject)}
                        style={heroProject.focus ? { objectPosition: heroProject.focus } : undefined}
                      />
                    </a>

                    <div className="showcase__foot">
                      <div className="showcase__info">
                        <p className="showcase__title">{heroProject.title}</p>
                        <p className="showcase__summary">{heroProject.summary}</p>
                      </div>
                      <a
                        href={projectPath(heroProject)}
                        className="showcase__cta cta--arrow"
                        onClick={e => {
                          if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                          e.preventDefault();
                          openDetail(heroProject, e.currentTarget);
                        }}
                      >
                        {heroProject.caseStudy ? 'Studi kasus' : 'Detail'} <span aria-hidden="true">→</span>
                        <span className="sr-only"> {heroProject.title}</span>
                      </a>
                    </div>
                  </SpotlightCard>

                  <nav className="showcase__switch" aria-label="Pratinjau karya unggulan">
                    {projects.map((p, i) => (
                      <button
                        key={p.title}
                        ref={el => {
                          heroSwitchRefs.current[i] = el;
                        }}
                        type="button"
                        className="showcase__pill"
                        aria-pressed={i === heroIndex}
                        data-active={i === heroIndex || undefined}
                        onClick={() => setHeroIndex(i)}
                        onKeyDown={e => handleHeroSwitchKey(e, i)}
                      >
                        <span className="showcase__pill-num">{pad(i + 1)}</span>
                        <span>{p.indexLabel || p.shortTitle || p.title}</span>
                      </button>
                    ))}
                  </nav>
                </div>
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
              <h2 className="eyebrow">Tentang</h2>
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
                    Keahlian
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
                        {k.example && <dd className="skills__example">Contoh: {k.example}</dd>}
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
              <p className="eyebrow">Kontak</p>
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
                        Lihat GitHub <span aria-hidden="true">↗</span>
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
            backLabel={route.fromTab === 0 ? 'Kembali ke profil' : 'Kembali ke karya'}
            onClose={route.close}
          />
        )}
      </main>
    </>
  );
}
