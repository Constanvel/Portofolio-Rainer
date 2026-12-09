"use client";

import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "framer-motion";
import ReactLenis from "lenis/react";
import React, { useEffect, useRef, useState } from "react";
import { LiquidGlass } from "@/components/ui/glass-sidebar-utils/liquid-glass";
import { cn } from "@/lib/utils";

type CharacterProps = {
  char: string;
  index: number;
  centerIndex: number;
  scrollYProgress: MotionValue<number>;
};

const CharacterV1 = ({
  char,
  index,
  centerIndex,
  scrollYProgress,
}: CharacterProps) => {
  const isSpace = char === " ";
  const distanceFromCenter = index - centerIndex;

  const x = useTransform(scrollYProgress, [0, 0.5], [distanceFromCenter * 50, 0]);
  const rotateX = useTransform(scrollYProgress, [0, 0.5], [distanceFromCenter * 50, 0]);

  return (
    <motion.span
      className={cn("inline-block text-orange-500", isSpace && "w-4")}
      style={{ x, rotateX }}
    >
      {char}
    </motion.span>
  );
};

const CharacterV2 = ({
  char,
  index,
  centerIndex,
  scrollYProgress,
}: CharacterProps) => {
  const distanceFromCenter = index - centerIndex;

  const x = useTransform(scrollYProgress, [0, 0.5], [distanceFromCenter * 50, 0]);
  const scale = useTransform(scrollYProgress, [0, 0.5], [0.75, 1]);
  const y = useTransform(scrollYProgress, [0, 0.5], [Math.abs(distanceFromCenter) * 50, 0]);

  return (
    <motion.img
      src={char}
      alt=""
      className="h-16 w-16 shrink-0 object-contain will-change-transform"
      style={{ x, scale, y, transformOrigin: "center" }}
    />
  );
};

const CharacterV3 = ({
  char,
  index,
  centerIndex,
  scrollYProgress,
}: CharacterProps) => {
  const distanceFromCenter = index - centerIndex;

  const x = useTransform(scrollYProgress, [0, 0.5], [distanceFromCenter * 90, 0]);
  const rotate = useTransform(scrollYProgress, [0, 0.5], [distanceFromCenter * 50, 0]);
  const y = useTransform(scrollYProgress, [0, 0.5], [-Math.abs(distanceFromCenter) * 20, 0]);
  const scale = useTransform(scrollYProgress, [0, 0.5], [0.75, 1]);

  return (
    <motion.img
      src={char}
      alt=""
      className="h-16 w-16 shrink-0 object-contain will-change-transform"
      style={{ x, rotate, y, scale, transformOrigin: "center" }}
    />
  );
};

const Skiper31 = () => {
  const targetRef = useRef<HTMLDivElement | null>(null);
  const targetRef2 = useRef<HTMLDivElement | null>(null);
  const targetRef3 = useRef<HTMLDivElement | null>(null);

  const { scrollYProgress } = useScroll({ target: targetRef });
  const { scrollYProgress: scrollYProgress2 } = useScroll({ target: targetRef2 });
  const { scrollYProgress: scrollYProgress3 } = useScroll({ target: targetRef3 });

  const text = "see more from ";
  const characters = text.split("");
  const centerIndex = Math.floor(characters.length / 2);

  const macIcon = [
    "https://cdn.21st.dev/assets/mirror/1d/1d364b72c9eaf1fe37d17ca88cd8fb541308dc0f3b09e2ab3b824f380b3493d5.svg",
    "https://cdn.21st.dev/assets/mirror/2f/2f86fca501dfed321a62f28743f29d9dd738dac91668eac5260ab746d1ef8840.svg",
    "https://cdn.21st.dev/assets/mirror/c6/c6c80c9ba890e199e94d35340fb4cf2d5790f339d9846800d68283e3e58e6031.svg",
    "https://cdn.21st.dev/assets/mirror/3b/3bf8cceead820aec50d4ee825a3fd02c5a1cd6665cc9cf4cbf3d9c8861a204bb.svg",
    "https://cdn.21st.dev/assets/mirror/66/6698757ee85997e8167b2eacaff8395d6987954185488f2e90b88ef387fec6c7.svg",
    "https://cdn.21st.dev/assets/mirror/b1/b17d2a2b592a06252efef522d5205f0c7a958f748d40df1011ed081417e42f85.svg",
  ];
  const iconCenterIndex = Math.floor(macIcon.length / 2);

  return (
    <ReactLenis root>
      <main className="w-full bg-white">
        <div className="top-22 absolute left-1/2 z-10 grid -translate-x-1/2 content-start justify-items-center gap-6 text-center text-black">
          <span className="relative max-w-[12ch] text-xs uppercase leading-tight opacity-40 after:absolute after:left-1/2 after:top-full after:h-16 after:w-px after:bg-gradient-to-b after:from-[#f5f4f3] after:to-black after:content-['']">
            Scroll to see more
          </span>
        </div>

        <div
          ref={targetRef}
          className="relative box-border flex h-[210vh] items-center justify-center gap-[2vw] overflow-hidden bg-[#f5f4f3] p-[2vw]"
        >
          <div
            className="font-geist w-full max-w-4xl text-center text-6xl font-bold uppercase tracking-tighter text-black"
            style={{ perspective: "500px" }}
          >
            {characters.map((char, index) => (
              <CharacterV1
                key={index}
                char={char}
                index={index}
                centerIndex={centerIndex}
                scrollYProgress={scrollYProgress}
              />
            ))}
          </div>
        </div>

        <div
          ref={targetRef2}
          className="relative -mt-[100vh] box-border flex h-[210vh] flex-col items-center justify-center gap-[2vw] overflow-hidden bg-[#f5f4f3] p-[2vw]"
        >
          <p className="font-geist flex items-center justify-center gap-3 text-2xl font-medium tracking-tight text-black">
            <Bracket className="h-12 text-black" />
            <span className="font-geist font-medium">integrate with your fav tech stack</span>
            <Bracket className="h-12 scale-x-[-1] text-black" />
          </p>

          <div className="flex flex-wrap items-center justify-center gap-8">
            {macIcon.map((char, index) => (
              <CharacterV2
                key={index}
                char={char}
                index={index}
                centerIndex={iconCenterIndex}
                scrollYProgress={scrollYProgress2}
              />
            ))}
          </div>
        </div>

        <div
          ref={targetRef3}
          className="relative -mt-[95vh] box-border flex h-[210vh] flex-col items-center justify-center gap-[2vw] overflow-hidden bg-[#f5f4f3] p-[2vw]"
        >
          <p className="font-geist flex items-center justify-center gap-3 text-2xl font-medium tracking-tight text-black">
            <Bracket className="h-12 text-black" />
            <span className="font-geist font-medium">integrate with your fav tech stack</span>
            <Bracket className="h-12 scale-x-[-1] text-black" />
          </p>

          <div className="flex flex-wrap items-center justify-center gap-8" style={{ perspective: "500px" }}>
            {macIcon.map((char, index) => (
              <CharacterV3
                key={index}
                char={char}
                index={index}
                centerIndex={iconCenterIndex}
                scrollYProgress={scrollYProgress3}
              />
            ))}
          </div>
        </div>
      </main>
    </ReactLenis>
  );
};

export interface StackWorkLink {
  label: string;
  slug: string;
}

export interface StackItem {
  id: string;
  label: string;
  category: string;
  description: string;
  icon: React.ReactNode;
  works?: StackWorkLink[];
}

export interface StackScrollShowcaseProps {
  heading?: string;
  hint?: string;
  items: StackItem[];
  onSelectWork?: (slug: string, trigger: HTMLElement) => void;
  className?: string;
}

function StackTile({
  item,
  index,
  total,
  scrollYProgress,
  active,
  reduced,
  onActivate,
  onDeactivate,
  onToggle,
  onSelectWork,
}: {
  item: StackItem;
  index: number;
  total: number;
  scrollYProgress: MotionValue<number>;
  active: boolean;
  reduced: boolean;
  onActivate: () => void;
  onDeactivate: () => void;
  onToggle: () => void;
  onSelectWork?: (slug: string, trigger: HTMLElement) => void;
}) {
  const tileRef = useRef<HTMLDivElement | null>(null);
  const lastPointerType = useRef<string>("mouse");
  const [align, setAlign] = useState<"left" | "center" | "right">("center");
  const [placement, setPlacement] = useState<"bottom" | "top">("bottom");

  const rowCols = 6;
  const colIndex = index % rowCols;
  const rowCenter = (Math.min(rowCols, total) - 1) / 2;
  const distanceFromCenter = colIndex - rowCenter;

  // Subtle, understated scroll settle without exaggerated rotation
  const x = useTransform(scrollYProgress, [0, 0.75], [reduced ? 0 : distanceFromCenter * 22, 0]);
  const y = useTransform(scrollYProgress, [0, 0.75], [reduced ? 0 : Math.abs(distanceFromCenter) * 8 + 10, 0]);
  const opacity = useTransform(scrollYProgress, [0, 0.6], [reduced ? 1 : 0.45, 1]);

  const measurePosition = () => {
    const el = tileRef.current;
    if (!el || typeof window === "undefined") return;
    const rect = el.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const vw = window.innerWidth;
    if (centerX < 180) setAlign("left");
    else if (vw - centerX < 180) setAlign("right");
    else setAlign("center");

    const spaceBelow = window.innerHeight - rect.bottom;
    setPlacement(spaceBelow >= 200 || rect.top < 220 ? "bottom" : "top");
  };

  const alignClass =
    align === "left"
      ? "left-0"
      : align === "right"
        ? "right-0"
        : "left-1/2 -translate-x-1/2";

  return (
    <motion.div
      ref={tileRef}
      className={cn("relative flex flex-col items-stretch will-change-transform", active ? "z-30" : "z-10")}
      style={{ x, y }}
      onPointerEnter={(e) => {
        if (e.pointerType !== "mouse") return;
        measurePosition();
        onActivate();
      }}
      onPointerLeave={(e) => {
        if (e.pointerType !== "mouse") return;
        onDeactivate();
      }}
    >
      <motion.button
        type="button"
        aria-expanded={active}
        aria-describedby={active ? `stack-tip-${item.id}` : undefined}
        onPointerDown={(e) => {
          lastPointerType.current = e.pointerType;
        }}
        onFocus={(e) => {
          if (!e.currentTarget.matches(":focus-visible")) return;
          measurePosition();
          onActivate();
        }}
        onBlur={(e) => {
          if (!e.currentTarget.parentElement?.contains(e.relatedTarget as Node | null)) {
            onDeactivate();
          }
        }}
        onClick={() => {
          measurePosition();
          if (lastPointerType.current === "mouse") onActivate();
          else onToggle();
        }}
        style={{
          opacity: active ? 1 : opacity,
          ...(active
            ? {
                backgroundColor: "var(--glass-selected)",
                boxShadow: "var(--glass-rim)",
              }
            : undefined),
        }}
        className={cn(
          "group relative flex h-[76px] w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-[14px] px-2.5 text-center transition-[opacity,background-color] duration-200 outline-none focus-visible:ring-[3px] focus-visible:ring-(--glass-ring)",
          active
            ? "text-(--text)"
            : "text-(--text) hover:bg-(--glass-hover)",
        )}
      >
        <span
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute inset-1.5 transition-opacity duration-150",
            active ? "opacity-100" : "opacity-0 group-hover:opacity-100",
          )}
        >
          <span className="absolute top-0 left-0 h-[3px] w-[3px] bg-(--dither-primary)" />
          <span className="absolute top-0 right-0 h-[3px] w-[3px] bg-(--dither-primary)" />
          <span className="absolute bottom-0 left-0 h-[3px] w-[3px] bg-(--dither-primary)" />
          <span className="absolute right-0 bottom-0 h-[3px] w-[3px] bg-(--dither-primary)" />
        </span>

        <span className="flex items-center justify-center [&_svg]:h-5 [&_svg]:w-5">
          {item.icon}
        </span>
        <span className="w-full truncate text-[12.5px] font-medium tracking-[-0.01em]">
          {item.label}
        </span>
      </motion.button>

      <AnimatePresence>
        {active && (
          <motion.div
            id={`stack-tip-${item.id}`}
            role="tooltip"
            initial={reduced ? { opacity: 1 } : { opacity: 0, y: placement === "bottom" ? -4 : 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: placement === "bottom" ? -2 : 2 }}
            transition={{ duration: 0.16, ease: [0.32, 0.72, 0, 1] }}
            className={cn(
              "absolute z-40",
              placement === "bottom" ? "top-full pt-2" : "bottom-full pb-2",
              alignClass,
            )}
          >
            <LiquidGlass
              variant="frosted"
              tint="var(--glass-tooltip)"
              className="w-[268px] max-w-[calc(100vw-36px)] rounded-[18px] p-3.5 text-left text-(--text)"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[13px] font-semibold tracking-[-0.01em] text-(--text)">
                  {item.label}
                </span>
                <span className="rounded-full bg-(--surface-elevated) px-2 py-0.5 text-[10px] font-medium tracking-[0.03em] text-(--text-secondary)">
                  {item.category}
                </span>
              </div>

              <p className="mt-1.5 text-[12.5px] leading-[1.52] text-(--text-secondary)">
                {item.description}
              </p>

              {item.works && item.works.length > 0 && (
                <div className="mt-2.5 flex flex-wrap items-center gap-1.5 border-t border-(--line) pt-2">
                  <span className="text-[11px] text-(--muted)">Dipakai di:</span>
                  {item.works.map((work) => (
                    <a
                      key={`${item.id}-${work.slug}`}
                      href={`/karya/${work.slug}`}
                      onClick={(e) => {
                        if (!onSelectWork || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
                          return;
                        }
                        e.preventDefault();
                        onSelectWork(work.slug, e.currentTarget);
                      }}
                      className="rounded-full bg-(--ambient-blue) px-2.5 py-0.5 text-[11px] font-medium text-(--interactive) transition-colors hover:bg-(--selected-bg) hover:text-(--accent-active)"
                    >
                      {work.label}
                    </a>
                  ))}
                </div>
              )}
            </LiquidGlass>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

/**
 * Refined glassmorphism stack showcase aligned with GlassSidebar's material,
 * monochromatic palette, specular rim, and hover/active states.
 */
const StackScrollShowcase = ({
  heading = "Teknologi & Penerapan",
  hint = "Arahkan kursor atau ketuk ikon untuk melihat detail penerapan.",
  items,
  onSelectWork,
  className,
}: StackScrollShowcaseProps) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const reduced = Boolean(useReducedMotion());
  const [activeId, setActiveId] = useState<string | null>(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start 96%", "start 66%"],
  });

  useEffect(() => {
    if (!activeId) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) {
        setActiveId(null);
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [activeId]);

  return (
    <div
      ref={containerRef}
      className={cn("relative z-20", className)}
      onKeyDown={(e) => {
        if (e.key === "Escape") setActiveId(null);
      }}
    >
      <div className="flex flex-col gap-1">
        <h3 className="text-[1.05rem] font-semibold tracking-[-0.015em] text-(--text)">
          {heading}
        </h3>
        <p className="text-[0.88rem] text-(--text-secondary)">{hint}</p>
      </div>

      <div className="relative mt-4">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-x-3 -inset-y-2.5 -z-10 rounded-[28px] opacity-75"
          style={{
            backgroundImage:
              "radial-gradient(circle, rgba(56, 189, 248, 0.34) 1px, transparent 1px), radial-gradient(circle, rgba(203, 213, 225, 0.55) 1px, transparent 1px)",
            backgroundSize: "10px 10px",
            backgroundPosition: "0 0, 5px 5px",
            WebkitMaskImage: "radial-gradient(ellipse 88% 82% at 50% 50%, rgba(0,0,0,0.45) 35%, transparent 98%)",
            maskImage: "radial-gradient(ellipse 88% 82% at 50% 50%, rgba(0,0,0,0.45) 35%, transparent 98%)",
          }}
        />
        <LiquidGlass
          variant="frosted"
          className="overflow-visible rounded-[22px] p-2 text-(--glass-foreground)"
        >
          <div className="grid grid-cols-2 gap-1 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {items.map((item, index) => (
              <StackTile
                key={item.id}
                item={item}
                index={index}
                total={items.length}
                scrollYProgress={scrollYProgress}
                active={activeId === item.id}
                reduced={reduced}
                onActivate={() => setActiveId(item.id)}
                onDeactivate={() => setActiveId((prev) => (prev === item.id ? null : prev))}
                onToggle={() => setActiveId((prev) => (prev === item.id ? null : item.id))}
                onSelectWork={onSelectWork}
              />
            ))}
          </div>
        </LiquidGlass>
      </div>
    </div>
  );
};

const Bracket = ({ className }: { className: string }) => {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 27 78" className={className} aria-hidden="true">
      <path
        fill="currentColor"
        d="M26.52 77.21h-5.75c-6.83 0-12.38-5.56-12.38-12.38V48.38C8.39 43.76 4.63 40 .01 40v-4c4.62 0 8.38-3.76 8.38-8.38V12.4C8.38 5.56 13.94 0 20.77 0h5.75v4h-5.75c-4.62 0-8.38 3.76-8.38 8.38V27.6c0 4.34-2.25 8.17-5.64 10.38 3.39 2.21 5.64 6.04 5.64 10.38v16.45c0 4.62 3.76 8.38 8.38 8.38h5.75v4.02Z"
      />
    </svg>
  );
};

export { Bracket, CharacterV1, CharacterV2, CharacterV3, Skiper31, StackScrollShowcase };
