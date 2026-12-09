"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export interface Milestone {
  id: string;
  title: string;
  description: string;
  date: string;
  org?: string;
}

export interface TimelineProps {
  milestones: Milestone[];
  className?: string;
}

/**
 * Scroll-driven alternating timeline adapted for Arctic White × Ordered Dithering:
 * a vertical Bayer stipple spine fills cleanly along the scroll axis while activating
 * milestone nodes and editorial cards on desktop (alternating) and mobile (left-aligned).
 */
export default function ScrollTimeline({ milestones, className }: TimelineProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const patternId = useId().replace(/:/g, "");

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) {
      setScrollProgress(1);
      return;
    }

    let rafId = 0;

    const updateProgress = () => {
      rafId = 0;
      if (!containerRef.current) return;

      const rect = containerRef.current.getBoundingClientRect();
      const windowHeight = window.innerHeight;
      const triggerPoint = windowHeight * 0.58;
      const totalHeight = Math.max(1, rect.height);
      const scrolledPast = triggerPoint - rect.top;

      const next = Math.max(0, Math.min(1, scrolledPast / totalHeight));
      setScrollProgress((prev) => (Math.abs(prev - next) < 0.002 ? prev : next));
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(updateProgress);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    updateProgress();

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  if (!milestones.length) return null;

  return (
    <div
      ref={containerRef}
      className={cn("mx-auto w-full max-w-4xl px-1 py-4 md:px-4 md:py-6", className)}
    >
      <div className="relative">
        {/* Background ordered Bayer stipple dot track */}
        <div
          aria-hidden="true"
          className="absolute top-2 bottom-2 left-4 w-[6px] -translate-x-1/2 overflow-hidden md:left-1/2"
        >
          <svg className="h-full w-full">
            <defs>
              <pattern
                id={`scroll-tl-bayer-${patternId}`}
                width="6"
                height="6"
                patternUnits="userSpaceOnUse"
              >
                <rect x="0" y="1" width="1.5" height="1.5" fill="#CBD5E1" />
                <rect x="3" y="3" width="1.5" height="1.5" fill="#BAE6FD" />
                <rect x="1" y="4" width="1.5" height="1.5" fill="#CBD5E1" opacity="0.55" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill={`url(#scroll-tl-bayer-${patternId})`} />
          </svg>
        </div>

        {/* Scroll-drawn Arctic spine overlay */}
        <div
          aria-hidden="true"
          className="absolute top-2 left-4 z-0 w-[2px] -translate-x-1/2 transition-[height] duration-100 ease-out md:left-1/2"
          style={{
            height: `calc(${(scrollProgress * 100).toFixed(2)}% - 8px)`,
            maxHeight: "calc(100% - 16px)",
            background:
              "linear-gradient(180deg, #0284C7 0%, #38BDF8 72%, #BAE6FD 100%)",
          }}
        />

        <div className="relative z-10 flex flex-col gap-10 md:gap-14">
          {milestones.map((milestone, index) => {
            const itemThreshold = index / (milestones.length - 1 || 1);
            const isActive = scrollProgress >= itemThreshold - 0.08;
            const isEven = index % 2 === 0;

            return (
              <div
                key={milestone.id}
                data-active={isActive ? "true" : "false"}
                className={cn(
                  "group relative flex w-full flex-col items-start md:flex-row",
                  isEven && "md:flex-row-reverse",
                )}
              >
                {/* Milestone node with Bayer orbital ticks when active */}
                <div
                  aria-hidden="true"
                  className={cn(
                    "absolute top-1.5 left-4 z-20 flex size-4 -translate-x-1/2 items-center justify-center rounded-full border-2 bg-white transition-all duration-500 md:left-1/2",
                    isActive
                      ? "scale-125 border-[#0284C7] shadow-[0_0_0_4px_#BAE6FD]"
                      : "scale-100 border-[#CBD5E1]",
                  )}
                >
                  {isActive && (
                    <span className="block size-1.5 rounded-full bg-[#0284C7]" />
                  )}
                </div>

                {/* Desktop spacing mirror */}
                <div className="hidden w-1/2 md:block" />

                {/* Editorial milestone copy */}
                <div
                  className={cn(
                    "w-full pl-11 transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none md:w-1/2 md:pl-0",
                    isEven ? "md:pr-12 md:text-right" : "md:pl-12 md:text-left",
                    isActive ? "translate-y-0 opacity-100" : "translate-y-6 opacity-35",
                  )}
                >
                  <div
                    className={cn(
                      "mb-2.5 inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11.5px] font-semibold tracking-[0.04em] tabular-nums transition-colors duration-300",
                      isActive
                        ? "border-[#bae6fd] bg-[#e0f2fe]/70 text-[#0369a1]"
                        : "border-[#e2e8f0] bg-[#f7f9fc] text-[#64748b]",
                    )}
                  >
                    {milestone.date}
                  </div>
                  <h4 className="text-[1.18rem] font-semibold leading-[1.28] tracking-[-0.02em] text-[#101828]">
                    {milestone.title}
                  </h4>
                  {milestone.org && (
                    <p className="mt-1 text-[0.84rem] font-medium text-[#64748b]">
                      {milestone.org}
                    </p>
                  )}
                  <p className="mt-2 text-[0.94rem] leading-[1.6] text-[#526174]">
                    {milestone.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export { ScrollTimeline };
