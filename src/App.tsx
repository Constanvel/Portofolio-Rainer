import { useEffect, useState, type CSSProperties } from 'react';
import Stepper, { Step } from './components/Stepper/Stepper';
import Work, { pad } from './components/Work';
import Closing from './components/Closing';
import Monogram from './components/Monogram';
import { preloadCarousel } from './components/CircularCarousel/CircularCarousel';
import { WaveField, useFitName } from './components/Waves';
import Trail from './components/Trail';
import { achievements, contacts, identity, isValidLink, learning, projects, services, skills, slug } from './content';
import { useCovers } from './covers';
import { useDetailRoute } from './detail';
import { lenis, useAnchorLinks, useMediaQuery, useReducedMotion, useSmoothScroll } from './motion';
import { getSiteUrl, HOME_META, projectMeta, projectPath } from './seo';

const TABS = ['Profil', 'Karya', 'Tentang', 'Kontak'];
const KARYA = 1;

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
  const featured = route.detail ? projects.indexOf(route.detail) : -1;
  const [tab, setTab] = useState(route.detail ? KARYA : 0);
  const [active, setActive] = useState(Math.max(featured, 0));

  // URL studi kasus (dibuka langsung, atau Back/Forward) selalu membawa ke tab Karya dan proyeknya.
  useEffect(() => {
    if (!route.detail) return;
    setTab(KARYA);
    if (featured >= 0) setActive(featured);
  }, [route.detail]);

  // Sinkronkan title, meta description, dan canonical saat membuka/menutup detail proyek.
  useEffect(() => {
    const meta = route.detail ? projectMeta(route.detail) : HOME_META;
    document.title = meta.title;
    const desc = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    if (desc) desc.content = meta.description;

    const siteUrl = getSiteUrl();
    const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (siteUrl) {
      const href = `${siteUrl}${route.detail ? projectPath(route.detail) : '/'}`;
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
  }, [route.detail]);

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

  return (
    <>
      <a className="skip" href="#panel">
        Langsung ke konten
      </a>
      <header className="masthead">
        <span className="masthead__name">{identity.name}</span>
      </header>

      <main id="panel" tabIndex={-1} className="page">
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
                      <dd>{k.tools}</dd>
                      {k.example && <dd className="skills__example">Contoh: {k.example}</dd>}
                    </div>
                  ))}
                </dl>
              </section>
              <div className="about__trails">
                <Trail id="trail-title" title="Jejak belajar" items={learning} />
                <Trail id="achievements-title" title="Pencapaian" items={achievements} />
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
                      <a className="cta" href={email.href}>
                        Kirim email <span aria-hidden="true">→</span>
                      </a>
                    )}
                    {github && (
                      <a className="cta cta--ghost" href={github.href} {...external(github.href)}>
                        Lihat GitHub <span aria-hidden="true">↗</span>
                        <span className="sr-only"> (tab baru)</span>
                      </a>
                    )}
                  </div>
                  <ul className="contact__list">
                    {links.map(c => (
                      <li key={c.label}>
                        <span className="label">{c.label}</span>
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

        <nav className="shortcuts" aria-label="Pintasan karya">
          <ul>
            {projects.map((p, i) => (
              <li key={p.title}>
                <a
                  href={projectPath(p)}
                  aria-current={tab === KARYA && active === i ? 'true' : undefined}
                  onClick={e => {
                    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                    e.preventDefault();
                    openWork(i);
                  }}
                >
                  <span className="shortcuts__num" aria-hidden="true">
                    {pad(i + 1)}
                  </span>
                  {p.shortTitle || p.title}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </main>
    </>
  );
}
