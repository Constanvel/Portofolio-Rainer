"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

type TimelineContextValue = {
  activeIndex: number | null;
  setActiveIndex: (idx: number | null) => void;
  revealed: boolean;
};

const TimelineContext = React.createContext<TimelineContextValue>({
  activeIndex: null,
  setActiveIndex: () => {},
  revealed: true,
});

export interface TimelineProps extends React.ComponentProps<"div"> {
  /** Tracks whether viewport entrance reveal has triggered. */
  revealed?: boolean;
}

export function Timeline({
  revealed = true,
  className,
  children,
  ...props
}: TimelineProps) {
  const [activeIndex, setActiveIndex] = React.useState<number | null>(null);

  return (
    <TimelineContext.Provider value={{ activeIndex, setActiveIndex, revealed }}>
      <div
        data-slot="timeline"
        data-revealed={revealed ? "true" : "false"}
        className={cn(
          "group/timeline grid grid-cols-1 gap-0 lg:grid-cols-4",
          className,
        )}
        {...props}
      >
        {children}
      </div>
    </TimelineContext.Provider>
  );
}

export interface TimelineItemProps extends React.ComponentProps<"div"> {
  step: number;
  isLast?: boolean;
}

export function TimelineItem({
  step,
  isLast = false,
  className,
  style,
  children,
  ...props
}: TimelineItemProps) {
  const { activeIndex, setActiveIndex } = React.useContext(TimelineContext);
  const isHovered = activeIndex === step;

  return (
    <div
      data-slot="timeline-item"
      data-step={step}
      data-last={isLast ? "true" : "false"}
      data-active={isHovered ? "true" : "false"}
      onPointerEnter={() => setActiveIndex(step)}
      onPointerLeave={() => setActiveIndex(null)}
      onFocusCapture={() => setActiveIndex(step)}
      onBlurCapture={() => setActiveIndex(null)}
      style={
        {
          "--tl-delay": `${step * 130}ms`,
          ...style,
        } as React.CSSProperties
      }
      className={cn(
        "group/tl-item relative flex flex-row gap-4 pb-8 last:pb-0 lg:flex-col lg:gap-0 lg:pb-0",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function TimelineHeader({
  className,
  children,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="timeline-header"
      className={cn(
        "relative flex shrink-0 flex-col items-center self-stretch lg:mb-4 lg:w-full lg:flex-row lg:self-auto",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

/**
 * Circular milestone indicator accented by subtle Arctic Bayer orbital micro-pixels.
 */
export function TimelineIndicator({
  isOngoing = false,
  className,
  ...props
}: React.ComponentProps<"span"> & { isOngoing?: boolean }) {
  return (
    <span
      data-slot="timeline-indicator"
      aria-hidden="true"
      className={cn(
        "relative z-10 inline-flex size-4 shrink-0 items-center justify-center",
        className,
      )}
      {...props}
    >
      {/* Dithered 4-pixel corner matrix accent emerging cleanly on hover or active reveal */}
      <svg
        viewBox="0 0 20 20"
        className="pointer-events-none absolute -inset-1 size-6 text-[#38BDF8] opacity-55 transition-all duration-300 group-hover/tl-item:scale-110 group-hover/tl-item:text-[#0284C7] group-hover/tl-item:opacity-100"
        fill="currentColor"
      >
        <rect x="2" y="2" width="1.5" height="1.5" opacity="0.65" />
        <rect x="16.5" y="2" width="1.5" height="1.5" opacity="0.65" />
        <rect x="2" y="16.5" width="1.5" height="1.5" opacity="0.65" />
        <rect x="16.5" y="16.5" width="1.5" height="1.5" opacity="0.65" />
      </svg>

      {/* Clean minimal circle matching ReUI reference on #FFFFFF ground */}
      <span
        className={cn(
          "relative block size-3 rounded-full border-2 bg-white transition-all duration-300",
          isOngoing
            ? "border-[#0284C7] shadow-[0_0_0_3px_#BAE6FD]"
            : "border-[#38BDF8] group-hover/tl-item:scale-110 group-hover/tl-item:border-[#0284C7] group-hover/tl-item:shadow-[0_0_0_3px_#BAE6FD]",
        )}
      />
    </span>
  );
}

/**
 * Ordered Bayer dithered connector line transitioning from stippled pixels to a crisp Arctic track
 * as the timeline enters the viewport. Supports both horizontal desktop & vertical mobile/tablet.
 */
export function TimelineSeparator({
  isLast = false,
  className,
  ...props
}: React.ComponentProps<"div"> & { isLast?: boolean }) {
  const { revealed } = React.useContext(TimelineContext);
  const patternId = React.useId().replace(/:/g, "");

  return (
    <div
      data-slot="timeline-separator"
      aria-hidden="true"
      className={cn(
        "relative flex-1 overflow-hidden",
        // Vertical track on < lg, Horizontal track on >= lg
        "my-1.5 w-[6px] lg:my-0 lg:ml-1.5 lg:h-[6px] lg:w-auto",
        isLast && "hidden lg:block lg:opacity-55",
        className,
      )}
      {...props}
    >
      {/* Persistent ordered Bayer 4x4 matrix dot baseline (works crisp both vertically & horizontally) */}
      <svg className="h-full w-full" aria-hidden="true">
        <defs>
          <pattern
            id={`bayer-${patternId}`}
            width="6"
            height="6"
            patternUnits="userSpaceOnUse"
          >
            <rect x="0" y="1" width="1.5" height="1.5" fill="#CBD5E1" />
            <rect x="3" y="3" width="1.5" height="1.5" fill="#BAE6FD" />
            <rect x="1" y="4" width="1.5" height="1.5" fill="#CBD5E1" opacity="0.6" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#bayer-${patternId})`} />
      </svg>

      {/* Progressive Arctic density sweep on viewport entry (dithered dots -> crisp hairline) */}
      <span
        style={{ transitionDelay: "var(--tl-delay, 0ms)" }}
        className={cn(
          "pointer-events-none absolute inset-0 transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
          "origin-top scale-y-0 lg:origin-left lg:scale-x-0 lg:scale-y-100",
          revealed && "scale-y-100 lg:scale-x-100",
        )}
      >
        {isLast ? (
          <span
            className="block h-[2px] w-full my-[2px]"
            style={{
              background:
                "linear-gradient(90deg, #38BDF8 0%, #BAE6FD 48%, transparent 100%)",
            }}
          />
        ) : (
          <span
            className="mx-auto block h-full w-[2px] lg:mx-0 lg:my-[2px] lg:h-[2px] lg:w-full"
            style={{
              background:
                "linear-gradient(135deg, #0284C7 0%, #38BDF8 50%, #BAE6FD 88%, #CBD5E1 100%)",
            }}
          />
        )}
      </span>
    </div>
  );
}

export function TimelineDate({
  className,
  children,
  ...props
}: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="timeline-date"
      className={cn(
        "text-[0.8rem] font-medium tabular-nums tracking-[0.04em] text-[#526174] transition-colors duration-200 group-hover/tl-item:text-[#0284C7]",
        className,
      )}
      {...props}
    >
      {children}
    </p>
  );
}

export function TimelineTitle({
  className,
  children,
  ...props
}: React.ComponentProps<"h4">) {
  return (
    <h4
      data-slot="timeline-title"
      className={cn(
        "mt-1 text-[1.02rem] font-semibold leading-[1.32] tracking-[-0.015em] text-[#101828]",
        className,
      )}
      {...props}
    >
      {children}
    </h4>
  );
}

export function TimelineContent({
  className,
  children,
  ...props
}: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="timeline-content"
      className={cn(
        "mt-2 text-[0.9rem] leading-[1.58] text-[#526174]",
        className,
      )}
      {...props}
    >
      {children}
    </p>
  );
}

export function useTimelineRevealed() {
  return React.useContext(TimelineContext).revealed;
}
