"use client";

import {
  type ComponentProps,
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

import { cn } from "@/lib/utils";

/* -------------------------------------------------------------------------- */
/*                                   slides                                   */
/* -------------------------------------------------------------------------- */

export type SqueezeSlide = {
  /** Stable key. Falls back to the position in the array. */
  id?: string | number;
  /** The opening line under the panels. */
  title: string;
  /** The secondary sentence that runs on from the title. */
  description?: string;
  /** Optional metadata text rendered inline before the title. */
  meta?: string;
  /** Picture for the panel. It crops from the middle as the panel narrows. */
  image?: string;
  /** Alt text for that picture. Leave it out and the picture reads as decoration. */
  imageAlt?: string;
  /** Any CSS background — a gradient, a colour, layers. Used when there is no picture. */
  background?: string;
  /** Custom editorial content rendered inside a typographic panel when `image` is omitted. */
  content?: ReactNode;
  /** Sits in the corner of the open panel: a wordmark, a pill, a caption. */
  overlay?: ReactNode;
  /** Use subtle dark gradient behind `overlay` over dark photography; false for light cards. */
  overlayScrim?: boolean;
  /** Text on the button. No text, no button. */
  action?: string;
  /** Where the button goes. */
  href?: string;
  /** Opens the link in a new tab. */
  target?: string;
  /** Optional identifier for restoring focus on certificate return. */
  actionCertSlug?: string;
  /** Runs instead of following `href`. */
  onAction?: (event: React.MouseEvent<HTMLElement>) => void;
};

/* -------------------------------------------------------------------------- */
/*                                  geometry                                  */
/* -------------------------------------------------------------------------- */

/** A number is read as pixels; a string goes through as written, `2rem` and all. */
type Size = number | string;

const size = (value: Size) => (typeof value === "number" ? `${value}px` : value);

const clamp = (value: number, low: number, high: number) =>
  Math.max(low, Math.min(high, value));

/**
 * The row is four columns and a tail of slats, and it is a strip that slides
 * rather than a ring that turns.
 */
const SHARES = [-0.06, 0.61, 0.3, 0.15];

/** The hovered column takes more room. */
const STRETCHED = [0, 0.71, 0.4, 0.25];

/** Its neighbours give a little up to pay for it. */
const SQUEEZED = [-0.12, 0.59, 0.28, 0.13];

/** One card in the strip. `key` keeps React on the same node as the strip grows. */
type Card = { key: number; slide: number };

/* -------------------------------------------------------------------------- */
/*                                    hooks                                   */
/* -------------------------------------------------------------------------- */

/** True while the reader asks for less movement. */
function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const read = () => setReduced(query.matches);
    read();
    query.addEventListener("change", read);
    return () => query.removeEventListener("change", read);
  }, []);

  return reduced;
}

/* -------------------------------------------------------------------------- */
/*                                 component                                  */
/* -------------------------------------------------------------------------- */

export type SqueezeCarouselProps = {
  /** The panels, in the order they are read. */
  slides: SqueezeSlide[];
  /** Which panel starts open. Default `0`. */
  defaultIndex?: number;
  /** Called with the panel that just opened. */
  onIndexChange?: (index: number) => void;
  /** Optional header element rendered left of the previous/next arrows. */
  header?: ReactNode;
  /** Height of the row. Default `clamp(180px, 24cqi, 280px)`. */
  height?: Size;
  /** Width of a slat in the tail. Default `8`. */
  slatWidth?: Size;
  /** Space between slats. Default `8`. */
  slatGap?: Size;
  /** Space between the four columns. Default `16`. */
  gap?: Size;
  /** Corner rounding on a panel. Default `12`. */
  radius?: Size;
  /** Milliseconds the slide takes. Default `900`. */
  duration?: number;
  /** Widen the panel under the pointer. Default `true`. */
  hoverGrow?: boolean;
  /** Step on by itself. Default `false`. */
  autoplay?: boolean;
  /** Milliseconds a panel stays open under autoplay. Default `6000`. */
  interval?: number;
  /** Show the two arrow buttons. Default `true`. */
  controls?: boolean;
  /** Fill behind the button and focus ring. Defaults to primary text `#101828`. */
  accent?: string;
  /** What sits on top of that fill. Defaults to `#ffffff`. */
  accentForeground?: string;
  /** What a screen reader calls the carousel. Default `"Featured"`. */
  label?: string;
  /** Extra classes for a single panel. */
  panelClassName?: string;
} & Omit<ComponentProps<"div">, "onSelect">;

/**
 * A carousel that gives one panel the room and squeezes the rest into slats
 * down the right-hand side. Opening a slat widens it and slides the row along;
 * the copy and the button underneath cross-fade to match.
 */
export function SqueezeCarousel({
  slides,
  defaultIndex = 0,
  onIndexChange,
  header,
  height = "clamp(180px, 24cqi, 280px)",
  slatWidth = 8,
  slatGap = 8,
  gap = 16,
  radius = 12,
  duration = 900,
  hoverGrow = true,
  autoplay = false,
  interval = 6000,
  controls = true,
  accent = "var(--text, #101828)",
  accentForeground = "var(--bg, #ffffff)",
  label = "Featured",
  panelClassName,
  className,
  style,
  ...props
}: SqueezeCarouselProps) {
  const count = slides.length;
  const wrap = (i: number) => ((i % count) + count) % count;

  const slats = clamp(count - 4, 1, 3);
  const visible = 4 + slats;

  const reduced = useReducedMotion();
  const ms = reduced ? 0 : duration;

  const ids = useId();
  const seed = useRef(0);
  const strip = useRef<HTMLDivElement>(null);

  const window0 = () =>
    Array.from({ length: visible }, (_, p) => ({
      key: seed.current++,
      slide: wrap(defaultIndex + p),
    }));

  const [cards, setCards] = useState<Card[]>(window0);
  const [column, setColumn] = useState(0);
  const columnRef = useRef(0);
  const forward = useRef(true);
  const [slid, setSlid] = useState(0);
  const [still, setStill] = useState(false);
  const [hover, setHover] = useState(-1);

  const open = cards[-column]?.slide ?? defaultIndex;
  const timers = useRef<number[]>([]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const settle = useCallback(() => {
    setCards((strip) =>
      forward.current ? strip.slice(-visible) : strip.slice(0, visible),
    );
    columnRef.current = 0;
    setColumn(0);
    setSlid(0);
    setStill(true);
  }, [visible]);

  useLayoutEffect(() => {
    if (!still) return;
    const id = requestAnimationFrame(() => setStill(false));
    return () => cancelAnimationFrame(id);
  }, [still]);

  const step = useCallback(
    (by: number) => {
      if (count < 2 || by === 0) return;

      timers.current.forEach(clearTimeout);
      timers.current = [];
      forward.current = by > 0;

      if (by > 0) {
        setCards((strip) => [
          ...strip,
          ...Array.from({ length: by }, (_, k) => ({
            key: seed.current++,
            slide: wrap(strip[strip.length - 1].slide + 1 + k),
          })),
        ]);
        columnRef.current -= by;
        setColumn(columnRef.current);
        setSlid((s) => s - by);
      } else {
        setCards((strip) => [
          ...Array.from({ length: -by }, (_, k) => ({
            key: seed.current++,
            slide: wrap(strip[0].slide - (-by - k)),
          })),
          ...strip,
        ]);
        setSlid((s) => s + by);
        setStill(true);
        timers.current.push(window.setTimeout(() => setSlid(0), 0));
      }

      timers.current.push(window.setTimeout(settle, ms + 20));
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [count, ms, settle],
  );

  useEffect(() => {
    onIndexChange?.(open);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (!autoplay || paused || reduced || count < 2) return;
    const timer = window.setTimeout(() => step(1), interval);
    return () => clearTimeout(timer);
  }, [autoplay, paused, reduced, count, open, interval, step]);

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const moves: Record<string, number | undefined> = { ArrowRight: 1, ArrowLeft: -1 };
    const by = moves[event.key];
    if (by === undefined) return;
    event.preventDefault();
    step(by);
  };

  if (!count) return null;

  const slat = size(slatWidth);
  const shares = hoverGrow && hover >= 0 && hover <= 3 && !reduced ? null : SHARES;

  const shareOf = (col: number) => {
    if (shares) return SHARES[col];
    return hover === col ? STRETCHED[col] : SQUEEZED[col];
  };

  const widthOf = (col: number) => {
    if (col < 0 || col > 3) return slat;
    if (col === 0) return `calc(var(--sq-hero) + var(--sq-room) * ${shareOf(0)})`;
    return `calc(var(--sq-room) * ${shareOf(col)})`;
  };

  // Clamp hero width inside container so narrow viewports (~360px) never yield negative --sq-room
  const vars = {
    "--sq-h": size(height),
    "--sq-gap": size(gap),
    "--sq-slat-gap": size(slatGap),
    "--sq-radius": size(radius),
    "--sq-ms": `${ms}ms`,
    "--sq-ease": "cubic-bezier(0.16, 1, 0.3, 1)",
    "--sq-fill": accent,
    "--sq-on-fill": accentForeground,
    "--sq-hero": "min(calc(var(--sq-h) * 16 / 9), calc(100cqi - 72px))",
    "--sq-room": `max(0px, calc(100cqi - var(--sq-hero) - ${slats} * var(--sq-slat-gap) - 3 * var(--sq-gap) - ${slats} * ${slat}))`,
  } as CSSProperties;

  const move = `translateX(calc(${slid} * (${slat} + var(--sq-gap))))`;

  return (
    <div
      className={cn("flex w-full flex-col", className)}
      style={{
        containerType: "inline-size",
        fontFamily: "var(--font-sans, 'Geist', ui-sans-serif, system-ui, sans-serif)",
        ...vars,
        ...style,
      }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => {
        setPaused(false);
        setHover(-1);
      }}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      {...props}
    >
      {(header || (controls && count > 1)) && (
        <div className="mb-4 flex items-end justify-between gap-4">
          <div className="min-w-0 flex-1">{header}</div>
          {controls && count > 1 && (
            <div className="flex shrink-0 items-center gap-2">
              <Arrow back label={`Sebelumnya · ${label}`} onClick={() => step(-1)} />
              <Arrow label={`Berikutnya · ${label}`} onClick={() => step(1)} />
            </div>
          )}
        </div>
      )}

      <div className="w-full overflow-hidden" style={{ height: "var(--sq-h)" }}>
        <div
          ref={strip}
          role="tablist"
          aria-label={label}
          aria-orientation="horizontal"
          onKeyDown={onKeyDown}
          className="flex h-full w-max"
          style={{
            transform: move,
            transition: still ? "none" : `transform var(--sq-ms) var(--sq-ease)`,
          }}
        >
          {cards.map((card, place) => {
            const col = place + column;
            const slide = slides[card.slide];
            const front = col === 0;

            return (
              <button
                key={card.key}
                type="button"
                role="tab"
                id={`${ids}-tab-${card.key}`}
                aria-selected={front}
                aria-controls={`${ids}-panel`}
                aria-label={slide.title}
                tabIndex={front ? 0 : -1}
                onMouseMove={() => hoverGrow && setHover(col)}
                onClick={() => col > 0 && step(col)}
                className={cn(
                  "relative isolate h-full shrink-0 cursor-pointer overflow-hidden border border-(--line) bg-(--surface) p-0 text-left",
                  "outline-none focus-visible:ring-2 focus-visible:ring-offset-2",
                  "focus-visible:ring-(--accent-active) focus-visible:ring-offset-background",
                  panelClassName,
                )}
                style={{
                  width: widthOf(col),
                  marginLeft:
                    place === 0
                      ? 0
                      : col < 4
                        ? "var(--sq-gap)"
                        : "var(--sq-slat-gap)",
                  borderRadius: `min(var(--sq-radius), calc(${widthOf(col)} / 2))`,
                  transitionProperty: "width, margin-left",
                  transitionDuration: still ? "0s" : "var(--sq-ms)",
                  transitionTimingFunction: "var(--sq-ease)",
                }}
              >
                <Picture slide={slide} front={front} />

                {slide.overlay && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end p-3.5 sm:p-4"
                    style={{
                      opacity: front ? 1 : 0,
                      transition: `opacity var(--sq-ms) var(--sq-ease)`,
                      ...(slide.overlayScrim
                        ? {
                            paddingTop: "3rem",
                            backgroundImage: "linear-gradient(to top, rgba(16, 24, 40, 0.45), transparent)",
                          }
                        : undefined),
                    }}
                  >
                    {slide.overlay}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div id={`${ids}-panel`} role="tabpanel" aria-live="polite" className="mt-5 grid sm:mt-6">
        {slides.map((slide, i) => {
          const shown = i === open;

          return (
            <div
              key={slide.id ?? i}
              aria-hidden={!shown}
              className="col-start-1 row-start-1 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-8"
              style={{
                opacity: shown ? 1 : 0,
                visibility: shown ? "visible" : "hidden",
                pointerEvents: shown ? "auto" : "none",
                transition: `opacity var(--sq-ms) var(--sq-ease), visibility var(--sq-ms)`,
              }}
            >
              <div className="max-w-[46rem] text-[14.5px] leading-[1.6] sm:text-[15.5px]">
                {slide.meta && (
                  <p className="mb-1 text-[12px] font-medium tracking-[0.02em] text-(--muted)">
                    {slide.meta}
                  </p>
                )}
                <p>
                  <span className="font-semibold text-(--text)">{slide.title}</span>{" "}
                  {slide.description && (
                    <span className="text-(--text-secondary)">{slide.description}</span>
                  )}
                </p>
              </div>

              {slide.action && <Action slide={slide} shown={shown} />}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                                   pieces                                   */
/* -------------------------------------------------------------------------- */

function Picture({ slide, front }: { slide: SqueezeSlide; front: boolean }) {
  const box = {
    width: "var(--sq-hero)",
    minWidth: "100%",
  } as const;

  if (slide.image) {
    return (
      <img
        src={slide.image}
        alt={slide.imageAlt ?? ""}
        draggable={false}
        className="absolute inset-y-0 left-1/2 h-full max-w-none -translate-x-1/2 object-cover object-top"
        style={box}
      />
    );
  }

  return (
    <span
      aria-hidden="true"
      className="absolute inset-y-0 left-1/2 flex h-full -translate-x-1/2 flex-col justify-between p-5 sm:p-6"
      style={{
        background: slide.background ?? "linear-gradient(135deg, #ffffff 0%, #f7f9fc 62%, #e0f2fe 100%)",
        opacity: front ? 1 : 0.72,
        transition: `opacity var(--sq-ms) var(--sq-ease)`,
        ...box,
      }}
    >
      {slide.content}
    </span>
  );
}

function Arrow({
  back = false,
  label,
  onClick,
}: {
  back?: boolean;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="btn btn--glass arc-ctrl"
    >
      <span aria-hidden="true">{back ? "←" : "→"}</span>
    </button>
  );
}

function Action({ slide, shown }: { slide: SqueezeSlide; shown: boolean }) {
  const inside = (
    <>
      <span>{slide.action}</span>
      <span aria-hidden="true">→</span>
    </>
  );

  if (slide.href) {
    return (
      <a
        href={slide.href}
        data-cert={slide.actionCertSlug}
        target={slide.target}
        rel={slide.target === "_blank" ? "noreferrer" : undefined}
        tabIndex={shown ? 0 : -1}
        onClick={slide.onAction}
        className="btn btn--glass shrink-0"
      >
        {inside}
      </a>
    );
  }

  return (
    <button type="button" tabIndex={shown ? 0 : -1} onClick={slide.onAction} className="btn btn--glass shrink-0">
      {inside}
    </button>
  );
}

export default SqueezeCarousel;
