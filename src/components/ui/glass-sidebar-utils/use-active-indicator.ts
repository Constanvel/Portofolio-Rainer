"use client";

import * as React from "react";

export interface ActiveIndicatorRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

/**
 * Tracks the bounding box of the active element matching `selector` inside
 * `containerRef`, relative to the container's scroll coordinates, so a sliding
 * highlight indicator follows route/section changes and sidebar width transitions.
 */
export function useActiveIndicator(
  containerRef: React.RefObject<HTMLElement | null>,
  selector: string,
): ActiveIndicatorRect | null {
  const [rect, setRect] = React.useState<ActiveIndicatorRect | null>(null);

  React.useLayoutEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let rafId = 0;

    const measure = () => {
      const active = container.querySelector<HTMLElement>(selector);
      if (!active) {
        setRect(prev => (prev ? null : prev));
        return;
      }

      const cRect = container.getBoundingClientRect();
      const aRect = active.getBoundingClientRect();
      const next: ActiveIndicatorRect = {
        left: aRect.left - cRect.left + container.scrollLeft,
        top: aRect.top - cRect.top + container.scrollTop,
        width: aRect.width,
        height: aRect.height,
      };

      setRect(prev => {
        if (
          prev &&
          Math.abs(prev.left - next.left) < 0.25 &&
          Math.abs(prev.top - next.top) < 0.25 &&
          Math.abs(prev.width - next.width) < 0.25 &&
          Math.abs(prev.height - next.height) < 0.25
        ) {
          return prev;
        }
        return next;
      });
    };

    const schedule = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(measure);
    };

    measure();

    const ro = new ResizeObserver(schedule);
    ro.observe(container);
    const activeInitial = container.querySelector<HTMLElement>(selector);
    if (activeInitial) ro.observe(activeInitial);

    const mo = new MutationObserver(() => {
      schedule();
      const activeNow = container.querySelector<HTMLElement>(selector);
      if (activeNow) ro.observe(activeNow);
    });
    mo.observe(container, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ["aria-current", "data-collapsed", "class"],
    });

    window.addEventListener("resize", schedule, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      mo.disconnect();
      window.removeEventListener("resize", schedule);
    };
  }, [containerRef, selector]);

  return rect;
}
