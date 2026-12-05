import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import Stepper, { Step } from './components/Stepper/Stepper';
import Work from './components/Work';
import Closing from './components/Closing';
import ContactIcon from './components/ContactIcon';
import TechIcon from './components/TechIcon';
import CertificatePreview from './components/CertificatePreview';
import Monogram from './components/Monogram';
import { preloadCarousel } from './components/CircularCarousel/CircularCarousel';
import { WaveField, useFitName } from './components/Waves';
import Trail from './components/Trail';
import { achievements, contacts, identity, isValidLink, learning, projects, services, skills, slug } from './content';
import { useCovers } from './covers';
import { useCertRoute, useDetailRoute } from './detail';
import { lenis, useAnchorLinks, useMediaQuery, useReducedMotion, useSmoothScroll } from './motion';
import { certMeta, certPath, certSlug, getSiteUrl, HOME_META, projectMeta, projectPath } from './seo';

const TABS = ['Profil', 'Karya', 'Tentang', 'Kontak'];
const KARYA = 1;
const TENTANG = 2;

// Warna Stepper (inline var mengalahkan CSS kelas, jadi diberikan lewat prop style).
const TAB_THEME = {
  '--stepper-well': 'transparent',
  '--stepper-tile': '#2c2333',
  '--stepper-tile-edge': 'rgba(255, 255, 255, 0.1)',
  '--stepper-tile-highlight': 'rgba(255, 255, 255, 0.06)',
  '--stepper-tile-shadow': 'none',
  '--stepper-ink': '#f4f1f5',
  '--stepper-muted': 'rgba(244, 241, 245, 0.74)',
  '--stepper-faint': 'rgba(244, 241, 245, 0.32)',
  '--stepper-hover-fill': 'rgba(255, 255, 255, 0.04)',
} as CSSProperties;

export default function App() {
  const reduced = useReducedMotion();
  const finePointer = useMediaQuery('(hover: hover) and (pointer: fine)');
  useSmoothScroll(finePointer && !reduced);
  useAnchorLinks(reduced);
  const nameRef = useFitName();
  const srcs = useCovers(projects);
  const route = useDetailRoute();
  const certRoute = useCertRoute();
  const featured = route.detail ? projects.indexOf(route.detail) : -1;
  const [tab, setTab] = useState(route.detail ? KARYA : certRoute.active ? TENTANG : 0);
  const [active, setActive] = useState(Math.max(featured, 0));
  const certReturnRef = useRef<{ scrollY: number; slug: string } | null>(null);
  const restoreCertReturnRef = useRef(false);
  const wasCertActive = useRef(certRoute.active);

  // URL studi kasus (dibuka langsung, atau Back/Forward) selalu membawa ke tab Karya dan proyeknya.
  useEffect(() => {
    if (!route.detail) return;
    setTab(KARYA);
    if (featured >= 0) setActive(featured);
  }, [route.detail]);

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

  useEffect(() => {
    if (srcs) preloadCarousel(srcs);
  }, [srcs]);
  const links = contacts.filter(c => c.value && isValidLink(c.href));
  const email = links.find(c => c.href.startsWith('mailto:'));
  const github = links.find(c => c.href.includes('github.com'));
  const external = (href: string) => (href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {});

  // Panel baru bisa lebih pendek; ruang ini mencegah browser menggeser posisi bar tab.
  const goTab = (index: number) => {
    document.body.style.minHeight = window.scrollY > 0 ? `${window.scrollY + window.innerHeight}px` : '';
    setTab(index);
  };

  const openWork = (index = active) => {
    const panel = document.getElementById('panel')!;
    // Dari pintasan di bawah halaman: kembali ke atas agar karya yang dipilih terlihat.
    if (panel.getBoundingClientRect().top < 0) {
      if (lenis) lenis.scrollTo(0, { immediate: true });
      else window.scrollTo(0, 0);
    }
    setActive(index);
    goTab(KARYA);
  };

  const openCert = (href: string) => {
    document.body.style.minHeight = '';
    certReturnRef.current = { scrollY: window.scrollY, slug: certSlug(href) };
    certRoute.open(href);
    if (lenis) lenis.scrollTo(0, { immediate: true });
    else window.scrollTo(0, 0);
  };

  return (
    <>
      <a className="skip" href="#panel">
        Langsung ke konten
      </a>
      <header className="masthead">
        <span className="masthead__name">{identity.name}</span>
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
          radius={12}
          style={TAB_THEME}
        >
          <Step title={TABS[0]}>
            <div className="profile">
              <div className="profile__text">
                <h1 ref={nameRef} className="profile__name">
                  {identity.name}.
                </h1>
                <p className="profile__role">
                  {identity.role}
                </p>
                <p className="profile__intro">{identity.intro}</p>
                <button type="button" className="cta cta--arrow profile__cta" onClick={() => openWork()}>
                  Lihat karya <span aria-hidden="true">→</span>
                </button>
              </div>
              <div className="profile__art" aria-hidden="true">
                <WaveField reduced={reduced} />
                <Monogram />
              </div>
            </div>
          </Step>

          <Step title={TABS[1]}>
            <Work
              active={active}
              onActive={setActive}
              srcs={srcs}
              reduced={reduced}
              detail={route.detail}
              onOpen={p => route.open(slug(p))}
              onClose={route.close}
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
              <div className="about__trails">
                <Trail id="trail-title" title="Jejak belajar" items={learning} onOpenCert={openCert} />
                <Trail id="achievements-title" title="Pencapaian" items={achievements} onOpenCert={openCert} />
              </div>
            </div>
          </Step>

          <Step title={TABS[3]}>
            <div className="contact">
              <p className="eyebrow">Kontak</p>
              <section className="services" aria-labelledby="services-title">
                <h2 id="services-title" className="services__title">
                  Yang bisa saya bantu kerjakan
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
              <Closing />
              <p className="contact__lead">Saya terbuka untuk kolaborasi, lomba, dan apa pun yang perlu dibangun.</p>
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
            </div>
          </Step>
        </Stepper>
        )}
      </main>
    </>
  );
}
