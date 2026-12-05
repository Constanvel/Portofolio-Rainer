import { useState, type CSSProperties } from 'react';
import Stepper, { Step } from './components/Stepper/Stepper';
import Work, { pad } from './components/Work';
import Closing from './components/Closing';
import { WaveField, useFitName } from './components/Waves';
import Trail from './components/Trail';
import { achievements, contacts, identity, isValidLink, learning, projects, services, skills } from './content';
import { useCovers } from './covers';
import { useAnchorLinks, useMediaQuery, useReducedMotion, useSmoothScroll } from './motion';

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
  const [tab, setTab] = useState(0);
  const [active, setActive] = useState(0);
  const links = contacts.filter(c => c.value && isValidLink(c.href));
  const email = links.find(c => c.href.startsWith('mailto:'));
  const github = links.find(c => c.href.includes('github.com'));
  const external = (href: string) => (href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {});

  const openWork = (index = active) => {
    setActive(index);
    setTab(KARYA);
  };

  return (
    <>
      <a className="skip" href="#panel">
        Langsung ke konten
      </a>
      <header className="masthead">
        <span className="masthead__name">{identity.name}</span>
        <span className="masthead__studio">{identity.studio}</span>
      </header>

      <main id="panel" tabIndex={-1} className="page">
        <Stepper
          className="panel"
          step={tab + 1}
          onStepChange={n => setTab(n - 1)}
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
                  {identity.role} di {identity.studio}
                </p>
                <p className="profile__intro">{identity.intro}</p>
                <button type="button" className="cta profile__cta" onClick={() => openWork()}>
                  Lihat karya <span aria-hidden="true">→</span>
                </button>
              </div>
              <div className="profile__art" aria-hidden="true">
                <WaveField reduced={reduced} />
                <img src="/ribbon-r.svg" alt="" width={360} height={440} />
              </div>
            </div>
          </Step>

          <Step title={TABS[1]}>
            <Work active={active} onActive={setActive} srcs={srcs} reduced={reduced} />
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
                <button
                  type="button"
                  aria-current={tab === KARYA && active === i ? 'true' : undefined}
                  onClick={() => openWork(i)}
                >
                  <span className="shortcuts__num" aria-hidden="true">
                    {pad(i + 1)}
                  </span>
                  {p.shortTitle || p.title}
                </button>
              </li>
            ))}
          </ul>
        </nav>
      </main>
    </>
  );
}
