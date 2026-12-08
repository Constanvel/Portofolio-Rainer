"use client";

import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "framer-motion";
import ReactLenis from "lenis/react";
import React, { useEffect, useRef, useState } from "react";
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

  const rowCols = 6;
  const colIndex = index % rowCols;
  const rowCenter = (Math.min(rowCols, total) - 1) / 2;
  const distanceFromCenter = colIndex - rowCenter;

  const x = useTransform(scrollYProgress, [0, 0.78], [reduced ? 0 : distanceFromCenter * 46, 0]);
  const rotate = useTransform(scrollYProgress, [0, 0.78], [reduced ? 0 : distanceFromCenter * 18, 0]);
  const y = useTransform(scrollYProgress, [0, 0.78], [reduced ? 0 : Math.abs(distanceFromCenter) * 18 + 14, 0]);
  const scale = useTransform(scrollYProgress, [0, 0.78], [reduced ? 1 : 0.82, 1]);
  const opacity = useTransform(scrollYProgress, [0, 0.55], [reduced ? 1 : 0.35, 1]);

  const measureAlign = () => {
    const el = tileRef.current;
    if (!el || typeof window === "undefined") return;
    const rect = el.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const vw = window.innerWidth;
    if (centerX < 170) setAlign("left");
    else if (vw - centerX < 170) setAlign("right");
    else setAlign("center");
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
      className={cn("relative flex flex-col items-center will-change-transform", active ? "z-30" : "z-10")}
      style={{ x, rotate, y, scale, opacity, transformOrigin: "center" }}
      onPointerEnter={(e) => {
        if (e.pointerType !== "mouse") return;
        measureAlign();
        onActivate();
      }}
      onPointerLeave={(e) => {
        if (e.pointerType !== "mouse") return;
        onDeactivate();
      }}
    >
      <button
        type="button"
        aria-expanded={active}
        aria-describedby={active ? `stack-tip-${item.id}` : undefined}
        onPointerDown={(e) => {
          lastPointerType.current = e.pointerType;
        }}
        onFocus={(e) => {
          if (!e.currentTarget.matches(":focus-visible")) return;
          measureAlign();
          onActivate();
        }}
        onBlur={(e) => {
          if (!e.currentTarget.parentElement?.contains(e.relatedTarget as Node | null)) {
            onDeactivate();
          }
        }}
        onClick={() => {
          measureAlign();
          if (lastPointerType.current === "mouse") onActivate();
          else onToggle();
        }}
        className={cn(
          "group flex w-[106px] cursor-pointer flex-col items-center gap-2 rounded-2xl border px-2 py-3.5 text-center transition-[background-color,border-color,transform,box-shadow] duration-200 outline-none focus-visible:ring-2 focus-visible:ring-[#8aa4ff]",
          active
            ? "border-[#8aa4ff]/65 bg-[#1f2330] text-[#f2f3f5] shadow-[0_12px_30px_-10px_rgba(138,164,255,0.28)] -translate-y-0.5"
            : "border-white/10 bg-[#191b20] text-[#aeb4c0] hover:border-white/25 hover:bg-[#1e212a] hover:text-[#f2f3f5]",
        )}
      >
        <span
          className={cn(
            "flex h-10 w-10 items-center justify-center rounded-xl border transition-colors duration-200 [&_svg]:h-6 [&_svg]:w-6",
            active
              ? "border-[#8aa4ff]/35 bg-[#8aa4ff]/12 text-[#8aa4ff]"
              : "border-white/8 bg-[#14161b] text-[#f2f3f5] group-hover:text-[#8aa4ff]",
          )}
        >
          {item.icon}
        </span>
        <span className="w-full whitespace-nowrap text-[12px] font-medium tracking-[-0.01em] text-[#f2f3f5]">
          {item.label}
        </span>
      </button>

      <AnimatePresence>
        {active && (
          <motion.div
            id={`stack-tip-${item.id}`}
            role="tooltip"
            initial={reduced ? { opacity: 1 } : { opacity: 0, y: 6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: 4, scale: 0.98 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className={cn("absolute bottom-full z-40 pb-2.5", alignClass)}
          >
            <div className="w-[264px] max-w-[calc(100vw-36px)] rounded-2xl border border-[#8aa4ff]/30 bg-[#181b22]/96 p-3.5 text-left shadow-[0_18px_42px_-12px_rgba(0,0,0,0.75)] backdrop-blur-xl">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[13px] font-semibold tracking-[-0.01em] text-[#f2f3f5]">
                  {item.label}
                </span>
                <span className="rounded-full bg-[#8aa4ff]/14 px-2 py-0.5 text-[10px] font-semibold tracking-[0.04em] uppercase text-[#8aa4ff]">
                  {item.category}
                </span>
              </div>

              <p className="mt-1.5 text-[12.5px] leading-[1.52] text-[#aeb4c0]">
                {item.description}
              </p>

              {item.works && item.works.length > 0 && (
                <div className="mt-2.5 flex flex-wrap items-center gap-1.5 border-t border-white/8 pt-2">
                  <span className="text-[11px] font-medium text-[#aeb4c0]/80">Dipakai di:</span>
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
                      className="rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-[11px] font-medium text-[#8aa4ff] transition-colors hover:border-[#8aa4ff]/50 hover:bg-[#8aa4ff]/14"
                    >
                      {work.label}
                    </a>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

/**
 * Stack-only adaptation of Skiper31 (CharacterV3 scroll convergence + Bracket framing),
 * tailored for dark portfolios with interactive hover/focus tooltips on each stack item.
 */
const StackScrollShowcase = ({
  heading = "Teknologi & Penerapan",
  hint = "Arahkan kursor ke ikon untuk melihat penjelasan & proyek terkait.",
  items,
  onSelectWork,
  className,
}: StackScrollShowcaseProps) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const reduced = Boolean(useReducedMotion());
  const [activeId, setActiveId] = useState<string | null>(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start 92%", "center 58%"],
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
      className={cn("relative py-8", className)}
      onKeyDown={(e) => {
        if (e.key === "Escape") setActiveId(null);
      }}
    >
      <div className="flex flex-col items-center gap-2 text-center">
        <div className="flex items-center justify-center gap-3 text-[clamp(1.15rem,2.1vw,1.5rem)] font-medium tracking-[-0.02em] text-[#f2f3f5]">
          <Bracket className="h-9 text-[#8aa4ff]" />
          <span>{heading}</span>
          <Bracket className="h-9 scale-x-[-1] text-[#8aa4ff]" />
        </div>
        <p className="text-[0.88rem] text-[#aeb4c0]">{hint}</p>
      </div>

      <div
        className="mx-auto mt-9 flex max-w-[740px] flex-wrap items-center justify-center gap-3.5 sm:gap-4"
        style={{ perspective: "600px" }}
      >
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
