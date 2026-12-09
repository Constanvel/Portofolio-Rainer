"use client";

import * as React from "react";
import {
  Timeline,
  TimelineContent,
  TimelineDate,
  TimelineHeader,
  TimelineIndicator,
  TimelineItem,
  TimelineSeparator,
  TimelineTitle,
} from "@/components/ui/c-timeline-8-utils/timeline";
import type { Learning } from "@/content";
import { cn } from "@/lib/utils";

export interface DitheredLearningTimelineProps {
  id?: string;
  title?: string;
  items: Learning[];
  className?: string;
}

/**
 * Dithered Learning Timeline adapted from ReUI Release Cycle Timeline (`c-timeline-8`),
 * merging minimalist horizontal milestones (desktop) and vertical stacking (tablet/mobile)
 * with Arctic ordered-dither connectors that smoothly reconstruct upon viewport entry.
 */
export default function DitheredLearningTimeline({
  id = "trail-title",
  title = "Jejak belajar",
  items,
  className,
}: DitheredLearningTimelineProps) {
  const containerRef = React.useRef<HTMLElement>(null);
  const [revealed, setRevealed] = React.useState(false);

  React.useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) {
      setRevealed(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setRevealed(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  if (!items.length) return null;

  return (
    <section
      ref={containerRef}
      aria-labelledby={id}
      className={cn("learning-timeline", className)}
    >
      <div className="mb-6 flex flex-wrap items-baseline justify-between gap-2">
        <h3 id={id} className="eyebrow">
          {title}
        </h3>
        <span className="text-[0.8rem] font-medium tabular-nums text-[#64748B]">
          {items.length} fase perjalanan
        </span>
      </div>

      <Timeline revealed={revealed}>
        {items.map((item, idx) => {
          const isLast = idx === items.length - 1;
          const isOngoing = item.date.toLowerCase() === "berjalan";

          return (
            <TimelineItem key={item.title} step={idx} isLast={isLast}>
              <TimelineHeader>
                <TimelineIndicator isOngoing={isOngoing} />
                <TimelineSeparator isLast={isLast} />
              </TimelineHeader>

              <div
                style={{ transitionDelay: `${idx * 100}ms` }}
                className={cn(
                  "flex-1 rounded-[12px] p-2 -m-1 transition-all duration-500 motion-reduce:transition-none lg:mr-5 lg:p-2",
                  revealed ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0",
                  "group-hover/tl-item:bg-[#F7F9FC]/80",
                )}
              >
                <TimelineDate>
                  {isOngoing ? (
                    <span className="inline-flex items-center gap-1.5 text-[#0284C7]">
                      <span>{item.date}</span>
                    </span>
                  ) : (
                    item.date
                  )}
                </TimelineDate>
                <TimelineTitle>{item.title}</TimelineTitle>
                <p className="mt-1 text-[0.82rem] font-medium text-[#64748B]">
                  {item.org}
                </p>
                <TimelineContent>{item.concrete}</TimelineContent>
              </div>
            </TimelineItem>
          );
        })}
      </Timeline>
    </section>
  );
}
