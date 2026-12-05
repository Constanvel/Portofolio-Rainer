import { useId, useRef, useState, type KeyboardEvent } from 'react';
import { experiments, isValidLink } from '../content';
import { useMediaQuery } from '../motion';

/**
 * Eksperimen Rainer: tiga baris judul + satu area preview bersama.
 * Desktop: preview di kanan. Ponsel: preview tepat di bawah judul yang dipilih.
 * Tombol memakai pola disclosure (aria-expanded) sehingga posisi preview bebas; panah atas/bawah, Home, End berpindah.
 */
export default function Experiments() {
  const [active, setActive] = useState(0);
  const phone = useMediaQuery('(max-width: 767px)');
  const uid = useId();
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const e = experiments[active];

  const onKey = (event: KeyboardEvent, i: number) => {
    const n = experiments.length;
    const map: Record<string, number> = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: n - 1 };
    if (!(event.key in map)) return;
    event.preventDefault();
    const next = (map[event.key] + n) % n;
    setActive(next);
    buttons.current[next]?.focus();
  };

  const preview = (
    <div className="exp__preview" id={`${uid}-preview`} role="region" aria-label={`Preview ${e.title}`} key={active}>
      <img src={e.image} alt={e.alt} loading="lazy" />
      <p className="exp__summary">{e.summary}</p>
      <ul className="exp__points">
        {e.points.map(p => (
          <li key={p}>{p}</li>
        ))}
      </ul>
      {isValidLink(e.href) && (
        <p className="links">
          <a href={e.href} target="_blank" rel="noopener noreferrer">
            Lihat repo <span aria-hidden="true">↗</span>
            <span className="sr-only"> {e.title} (tab baru)</span>
          </a>
        </p>
      )}
    </div>
  );

  return (
    <section className="exp" aria-labelledby={`${uid}-title`}>
      <h3 id={`${uid}-title`} className="eyebrow">
        Eksperimen Rainer
      </h3>
      <div className="exp__grid">
        <ul className="exp__list">
          {experiments.map((x, i) => (
            <li key={x.title}>
              <button
                ref={el => {
                  buttons.current[i] = el;
                }}
                type="button"
                className="exp__row"
                aria-expanded={i === active}
                aria-controls={i === active ? `${uid}-preview` : undefined}
                onClick={() => setActive(i)}
                onKeyDown={ev => onKey(ev, i)}
              >
                <span className="exp__num" aria-hidden="true">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span className="exp__title">{x.title}</span>
                <span className="exp__meta">{x.meta}</span>
              </button>
              {phone && i === active && preview}
            </li>
          ))}
        </ul>
        {!phone && preview}
      </div>
    </section>
  );
}
