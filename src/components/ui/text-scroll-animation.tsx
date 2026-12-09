"use client";

import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "framer-motion";
import React, { useEffect, useRef, useState } from "react";
import { LiquidGlass } from "@/components/ui/glass-sidebar-utils/liquid-glass";
import { cn } from "@/lib/utils";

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
      className={cn("relative flex flex-col items-stretch", active ? "z-30" : "z-10")}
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

export { Bracket, StackScrollShowcase };
export default StackScrollShowcase;
