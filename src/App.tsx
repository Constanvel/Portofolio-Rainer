import Hero from './components/Hero';
import Works from './components/Works';
import { contacts, identity, isValidLink } from './content';
import { useAnchorLinks, useMediaQuery, useReducedMotion, useSmoothScroll } from './motion';

export default function App() {
  const reduced = useReducedMotion();
  const finePointer = useMediaQuery('(hover: hover) and (pointer: fine)');
  useSmoothScroll(finePointer && !reduced);
  useAnchorLinks(reduced);
  const links = contacts.filter(c => c.value && isValidLink(c.href));

  return (
    <>
      <a className="skip" href="#karya">
        Langsung ke karya
      </a>
      <header className="topbar">
        <a className="topbar__mark" href="#" aria-label={`${identity.name}, kembali ke atas`}>
          {identity.name}
        </a>
        <nav aria-label="Utama">
          <ul>
            <li><a href="#karya">Karya</a></li>
            <li><a href="#tentang">Tentang</a></li>
            <li><a href="#kontak">Kontak</a></li>
          </ul>
        </nav>
      </header>

      <main>
        <Hero reduced={reduced} />
        <Works reduced={reduced} />

        <section className="section about" aria-labelledby="tentang">
          <header className="section__head">
            <p className="section__no" aria-hidden="true">02</p>
            <h2 id="tentang" tabIndex={-1}>Tentang</h2>
          </header>
          <div className="about__grid">
            <blockquote className="about__quote">
              <p>“{identity.quote}”</p>
            </blockquote>
            <p className="about__text">{identity.about}</p>
          </div>
        </section>

        <section className="section contact" aria-labelledby="kontak">
          <header className="section__head">
            <p className="section__no" aria-hidden="true">03</p>
            <h2 id="kontak" tabIndex={-1}>Kontak</h2>
          </header>
          {links.length ? (
            <ul className="contact__list">
              {links.map(c => (
                <li key={c.label}>
                  <span className="label">{c.label}</span>
                  <a href={c.href} {...(c.href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
                    {c.value}
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <p className="muted contact__empty">Detail kontak profesional sedang dilengkapi.</p>
          )}
        </section>
      </main>

      <footer className="footer">
        <p>© {new Date().getFullYear()} {identity.name}</p>
        <p>{identity.role} · {identity.studio}</p>
      </footer>
    </>
  );
}
