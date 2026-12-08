"use client";

import * as React from "react";

/**
 * Brief Bayer 4x4 ordered dither reveal for project previews.
 * Dissolves away cleanly in ~380ms and unmounts its canvas completely so the
 * underlying project screenshot always renders at full native clarity.
 */

const BAYER_4 = [
  0, 8, 2, 10,
  12, 4, 14, 6,
  3, 11, 1, 9,
  15, 7, 13, 5,
].map((v) => (v + 0.5) / 16);

export type DitheredRevealProps = {
  children: React.ReactNode;
  /** Change this key (e.g. project slug) to replay the brief dissolve reveal. */
  revealKey?: string;
  /** Duration in milliseconds (default 380). */
  duration?: number;
  /** Cell size in CSS px (default 5). */
  pixelSize?: number;
  className?: string;
};

export default function DitheredReveal({
  children,
  revealKey = "default",
  duration = 380,
  pixelSize = 5,
  className,
}: DitheredRevealProps) {
  const wrapRef = React.useRef<HTMLDivElement>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const [done, setDone] = React.useState(false);

  React.useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const lowEnd =
      typeof navigator !== "undefined" &&
      typeof navigator.hardwareConcurrency === "number" &&
      navigator.hardwareConcurrency <= 2;

    if (prefersReduced || lowEnd) {
      setDone(true);
      return;
    }

    setDone(false);
  }, [revealKey]);

  React.useEffect(() => {
    if (done) return;
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      setDone(true);
      return;
    }

    const rect = wrap.getBoundingClientRect();
    const width = Math.max(1, Math.round(rect.width));
    const height = Math.max(1, Math.round(rect.height));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cell = Math.max(4, Math.round(pixelSize));
    const cols = Math.ceil(width / cell);
    const rows = Math.ceil(height / cell);

    canvas.width = Math.max(1, Math.round(width * dpr));
    canvas.height = Math.max(1, Math.round(height * dpr));

    let rafId = 0;
    const start = performance.now();

    const frame = (now: number) => {
      const raw = Math.min(1, (now - start) / Math.max(120, duration));
      // Smooth ease-out curve so cells clear crisply with natural momentum
      const progress = 1 - Math.pow(1 - raw, 2.2);

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      if (raw >= 1) {
        setDone(true);
        return;
      }

      // Draw ordered Bayer mask: white base cells + soft Arctic blue leading fringe
      const whiteCells: number[] = [];
      const iceCells: number[] = [];
      const blueCells: number[] = [];

      for (let y = 0; y < rows; y++) {
        // Subtle top-to-bottom wave offset so the dissolve sweeps gracefully
        const rowBias = (y / Math.max(1, rows)) * 0.24;
        const localProgress = Math.max(0, Math.min(1, (progress * 1.24) - rowBias));

        for (let x = 0; x < cols; x++) {
          const thr = BAYER_4[((y & 3) << 2) | (x & 3)];
          const remain = thr - localProgress;
          if (remain <= 0) continue;

          if (remain < 0.14) {
            blueCells.push(x, y);
          } else if (remain < 0.34) {
            iceCells.push(x, y);
          } else {
            whiteCells.push(x, y);
          }
        }
      }

      if (whiteCells.length) {
        ctx.fillStyle = "rgba(255, 255, 255, 0.96)";
        for (let i = 0; i < whiteCells.length; i += 2) {
          ctx.fillRect(whiteCells[i] * cell, whiteCells[i + 1] * cell, cell, cell);
        }
      }
      if (iceCells.length) {
        ctx.fillStyle = "rgba(186, 230, 253, 0.92)";
        for (let i = 0; i < iceCells.length; i += 2) {
          ctx.fillRect(iceCells[i] * cell, iceCells[i + 1] * cell, cell, cell);
        }
      }
      if (blueCells.length) {
        ctx.fillStyle = "rgba(56, 189, 248, 0.85)";
        for (let i = 0; i < blueCells.length; i += 2) {
          ctx.fillRect(blueCells[i] * cell, blueCells[i + 1] * cell, cell, cell);
        }
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [done, duration, pixelSize, revealKey]);

  return (
    <div ref={wrapRef} className={className} style={{ position: "relative" }}>
      {children}
      {!done && (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            pointerEvents: "none",
            imageRendering: "pixelated",
            borderRadius: "inherit",
            zIndex: 2,
          }}
        />
      )}
    </div>
  );
}
