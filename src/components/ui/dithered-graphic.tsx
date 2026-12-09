"use client";

import * as React from "react";

/**
 * Reusable Arctic Dither Graphic Component
 *
 * Implements mathematical Ordered Bayer Matrix (4x4 / 8x8), Halftone Dot Matrix,
 * and Stipple dithering on a DPR-aware HTML5 Canvas 2D surface.
 *
 * Performance & Accessibility:
 * - Pauses any animation loop automatically via IntersectionObserver when offscreen.
 * - Honors `prefers-reduced-motion: reduce` (renders crisp static dither immediately).
 * - Low-end hardware fallback (`hardwareConcurrency <= 2`) disables continuous animation.
 * - Crisp integer-snapped pixel grid across 1x / 2x / 3x pixel densities.
 */

export type DitherPatternType = "bayer8" | "bayer4" | "halftone" | "stipple";
export type DitherFadeDirection = "bottom" | "top" | "left" | "right" | "radial" | "diagonal";
export type DitherVariant =
  | "band"
  | "sphere"
  | "torus"
  | "topography"
  | "flow"
  | "wave"
  | "divider"
  | "wordmark";
export type DitherMaskMode = "fill" | "cutout" | "horizon-invert";

export type DitheredGraphicProps = {
  /** Single hex color or ordered color ramp from light to deep ink. */
  color?: string | string[];
  /** Canvas base background (default transparent). */
  background?: string;
  /** Logical pixel cell size in CSS px (default 3). */
  pixelSize?: number;
  /** Controls overall particle coverage multiplier (0.2 - 2.0, default 1). */
  density?: number;
  /** Controls threshold curve contrast (0.2 - 2.0, default 1). */
  intensity?: number;
  /** Primary fade direction for band/wave/divider variants. */
  fadeDirection?: DitherFadeDirection;
  /** Ordered dithering algorithm. */
  patternType?: DitherPatternType;
  /** Geometric or typographic composition. */
  variant?: DitherVariant;
  /** Oversized wordmark text when variant="wordmark". */
  text?: string;
  /** Masking strategy for wordmark or geometric shapes. */
  maskMode?: DitherMaskMode;
  /** Subtle ambient drift speed (0 = static, recommended 0 - 0.5). */
  animationSpeed?: number;
  /** Enable subtle pointer ripple when hovered (wordmark / sphere). */
  interactive?: boolean;
  /** Overall opacity (0 - 1). */
  opacity?: number;
  className?: string;
  style?: React.CSSProperties;
  ariaLabel?: string;
};

// Default Arctic Dither ramp: Ice -> Soft -> Primary -> Strong -> Deep
export const ARCTIC_DITHER_RAMP = [
  "#bae6fd",
  "#7dd3fc",
  "#38bdf8",
  "#0ea5e9",
  "#0284c7",
];

// Normalized 4x4 Bayer matrix (values in [0, 1))
const BAYER_4 = [
  0, 8, 2, 10,
  12, 4, 14, 6,
  3, 11, 1, 9,
  15, 7, 13, 5,
].map((v) => (v + 0.5) / 16);

// Normalized 8x8 Bayer matrix (values in [0, 1))
const BAYER_8 = [
  0, 32, 8, 40, 2, 34, 10, 42,
  48, 16, 56, 24, 50, 18, 58, 26,
  12, 44, 4, 36, 14, 46, 6, 38,
  60, 28, 52, 20, 62, 30, 54, 22,
  3, 35, 11, 43, 1, 33, 9, 41,
  51, 19, 59, 27, 49, 17, 57, 25,
  15, 47, 7, 39, 13, 45, 5, 37,
  63, 31, 55, 23, 61, 29, 53, 21,
].map((v) => (v + 0.5) / 64);

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "").trim();
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean.padEnd(6, "0").slice(0, 6);
  const n = Number.parseInt(full, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function bayerThreshold(x: number, y: number, pattern: DitherPatternType): number {
  if (pattern === "bayer4") {
    return BAYER_4[((y & 3) << 2) | (x & 3)];
  }
  if (pattern === "stipple") {
    // Deterministic blue-noise-like interleaved gradient noise (Jorge Jimenez)
    const n = 52.9829189 * ((0.06711056 * x + 0.00583715 * y) % 1);
    return n - Math.floor(n);
  }
  return BAYER_8[((y & 7) << 3) | (x & 7)];
}

/** Smooth deterministic wave helper */
function organicWave(nx: number, phase: number): number {
  return (
    Math.sin(nx * Math.PI * 2.15 + phase) * 0.048 +
    Math.cos(nx * Math.PI * 4.4 - phase * 0.7) * 0.022 +
    Math.sin(nx * Math.PI * 0.9 + 0.6) * 0.03
  );
}

/** Builds a binary alpha bitmap of the wordmark centered & scaled to fit container cleanly */
function buildWordmarkMask(
  text: string,
  cols: number,
  rows: number
): Uint8Array {
  const mask = new Uint8Array(cols * rows);
  if (cols <= 0 || rows <= 0 || !text) return mask;

  const off = document.createElement("canvas");
  off.width = cols;
  off.height = rows;
  const ctx = off.getContext("2d", { willReadFrequently: true });
  if (!ctx) return mask;

  ctx.clearRect(0, 0, cols, rows);
  ctx.fillStyle = "#000000";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  // Start with a generous font size and measure to fit cleanly inside ~95% width & ~84% height
  const baseFont = rows * 0.92;
  const fontFamily = "'Geist', system-ui, -apple-system, 'Segoe UI', sans-serif";
  ctx.font = `800 ${baseFont}px ${fontFamily}`;
  const metrics = ctx.measureText(text);
  const measuredW = Math.max(1, metrics.width);
  const targetW = cols * 0.955;
  const scale = Math.min(1, targetW / measuredW);
  const finalSize = Math.max(12, Math.floor(baseFont * scale));

  ctx.font = `800 ${finalSize}px ${fontFamily}`;
  // Slight optical downward shift so oversized caps anchor firmly toward the bottom baseline
  ctx.fillText(text, cols / 2, rows * 0.54);

  const img = ctx.getImageData(0, 0, cols, rows).data;
  for (let i = 0; i < cols * rows; i++) {
    mask[i] = img[i * 4 + 3];
  }
  return mask;
}

export default function DitheredGraphic({
  color = ARCTIC_DITHER_RAMP,
  background = "transparent",
  pixelSize = 3,
  density = 1,
  intensity = 1,
  fadeDirection = "bottom",
  patternType = "bayer8",
  variant = "band",
  text = "RAINER",
  maskMode = "horizon-invert",
  animationSpeed = 0,
  interactive = false,
  opacity = 1,
  className,
  style,
  ariaLabel,
}: DitheredGraphicProps) {
  const wrapRef = React.useRef<HTMLDivElement>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const pointerRef = React.useRef<{ x: number; y: number; active: boolean }>({
    x: 0.5,
    y: 0.5,
    active: false,
  });

  // Memoize parsed RGB color stops so render loop allocates zero strings/arrays
  const paletteKey = Array.isArray(color) ? color.join(",") : color;
  const paletteRgb = React.useMemo(() => {
    const list = Array.isArray(color) ? color : [color];
    return list.map(hexToRgb);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paletteKey]);

  React.useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const lowEndDevice =
      typeof navigator !== "undefined" &&
      typeof navigator.hardwareConcurrency === "number" &&
      navigator.hardwareConcurrency <= 2;

    const canAnimate = !prefersReduced && !lowEndDevice && (animationSpeed > 0 || interactive);

    let width = 0;
    let height = 0;
    let cols = 0;
    let rows = 0;
    let cell = Math.max(2, Math.round(pixelSize));
    let dpr = 1;
    let wordmarkMask: Uint8Array | null = null;
    let inView = true;
    let rafId = 0;
    let phase = 0;
    let lastTime = 0;
    let dirty = true;

    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      width = Math.max(1, Math.round(rect.width));
      height = Math.max(1, Math.round(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      cell = Math.max(2, Math.round(pixelSize));

      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      cols = Math.ceil(width / cell);
      rows = Math.ceil(height / cell);

      if (variant === "wordmark") {
        wordmarkMask = buildWordmarkMask(text, cols, rows);
      } else {
        wordmarkMask = null;
      }
      dirty = true;
      draw();
    };

    const sampleField = (
      nx: number,
      ny: number,
      t: number,
      ptr: { x: number; y: number; active: boolean }
    ): number => {
      if (variant === "torus") {
        // Quick bounding reject outside the torus outer envelope
        const sx = (nx - 0.5) * 2;
        const sy = (ny - 0.5) * 2;
        if (sx * sx + sy * sy > 0.96) return 0;

        // Subtle interactive perspective tilt + ambient slow tumble
        const tiltX = interactive && ptr.active ? (ptr.x - 0.5) * 0.55 : 0;
        const tiltY = interactive && ptr.active ? (ptr.y - 0.5) * 0.45 : 0;
        const rotX = 0.72 + Math.sin(t * 0.55) * 0.14 + tiltY;
        const rotY = Math.cos(t * 0.42) * 0.22 + tiltX;

        const cx = Math.cos(rotX), snx = Math.sin(rotX);
        const cy = Math.cos(rotY), sny = Math.sin(rotY);
        const R = 0.52;
        const tube = 0.25;

        // Raymarch rotated 3D torus SDF (Orthographic-friendly framing)
        let depth = -1.2;
        let hit = false;
        let hx = sx, hy = sy, hz = 0;

        for (let s = 0; s < 14; s++) {
          const z = depth;
          // Rotate point p=(sx, sy, z) around Y then X
          const x1 = sx * cy - z * sny;
          const z1 = sx * sny + z * cy;
          const y2 = sy * cx - z1 * snx;
          const z2 = sy * snx + z1 * cx;

          const qx = Math.hypot(x1, z2) - R;
          const d = Math.hypot(qx, y2) - tube;
          if (d < 0.008) {
            hit = true;
            hx = sx;
            hy = sy;
            hz = z;
            break;
          }
          if (depth > 1.2) break;
          depth += Math.max(0.03, d * 0.85);
        }

        if (!hit) return 0;

        // Analytical finite-difference normal for crisp directional key lighting
        const eps = 0.015;
        const evalSdf = (px: number, py: number, pz: number) => {
          const x1 = px * cy - pz * sny;
          const z1 = px * sny + pz * cy;
          const y2 = py * cx - z1 * snx;
          const z2 = py * snx + z1 * cx;
          return Math.hypot(Math.hypot(x1, z2) - R, y2) - tube;
        };
        const gx = evalSdf(hx + eps, hy, hz) - evalSdf(hx - eps, hy, hz);
        const gy = evalSdf(hx, hy + eps, hz) - evalSdf(hx, hy - eps, hz);
        const gz = evalSdf(hx, hy, hz + eps) - evalSdf(hx, hy, hz - eps);
        const glen = Math.hypot(gx, gy, gz) || 1;
        const nx3 = gx / glen, ny3 = gy / glen, nz3 = gz / glen;

        // Key light top-left-front, negative nz points toward viewer in camera space
        const diff = Math.max(0, nx3 * -0.42 + ny3 * -0.52 + nz3 * -0.74);
        const rim = Math.pow(1 - Math.max(0, -nz3), 2.1) * 0.36;
        return clamp01((1 - diff) * 0.84 + rim + 0.08);
      }

      if (variant === "topography") {
        // Layered elevation ridge strata rendered with stepped ordered density
        const ridge0 = 0.24 + Math.sin(nx * 5.2 + t * 0.4) * 0.055 + Math.cos(nx * 11.4 - t * 0.25) * 0.025;
        const ridge1 = 0.44 + Math.sin(nx * 4.4 + 1.3 - t * 0.32) * 0.065 + Math.sin(nx * 9.8 + 0.7) * 0.028;
        const ridge2 = 0.66 + Math.cos(nx * 5.8 + 2.1 + t * 0.28) * 0.055 + Math.sin(nx * 12.2 - 0.5) * 0.022;
        const horizFade = Math.sin(nx * Math.PI);
        const crestWeight =
          (ny > ridge0 ? clamp01(1 - (ny - ridge0) / 0.22) * 0.34 : 0) +
          (ny > ridge1 ? clamp01(1 - (ny - ridge1) / 0.24) * 0.56 : 0) +
          (ny > ridge2 ? clamp01(1 - (ny - ridge2) / 0.26) * 0.86 : 0);
        return clamp01(crestWeight * Math.pow(clamp01(horizFade), 0.35));
      }

      if (variant === "flow") {
        // Billowing wave stream descending toward upper edge while settling at base
        const ribbonA = 0.46 + Math.sin(nx * Math.PI * 2.2 + t * 0.75) * 0.16 + Math.cos(nx * Math.PI * 4.1 - t * 0.45) * 0.07;
        const ribbonB = 0.62 + Math.cos(nx * Math.PI * 1.9 - t * 0.55) * 0.14 + Math.sin(nx * Math.PI * 3.5 + t * 0.3) * 0.05;
        const bandA = Math.exp(-Math.pow((ny - ribbonA) / 0.24, 2));
        const bandB = Math.exp(-Math.pow((ny - ribbonB) / 0.28, 2));
        const baseDissolve = fadeDirection === "top" ? Math.pow(ny, 1.35) : Math.pow(1 - ny, 1.25);
        return clamp01((bandA * 0.62 + bandB * 0.48) * 0.68 + baseDissolve * 0.42);
      }

      if (variant === "sphere") {
        const dx = (nx - 0.5) * 2;
        const dy = (ny - 0.5) * 2;
        const r2 = dx * dx + dy * dy;
        if (r2 >= 0.92) return 0;
        const nz = Math.sqrt(Math.max(0, 0.92 - r2));
        // Directional top-left key light + subtle rim light for editorial sculptural sphere
        const lx = -0.45 + Math.sin(t * 0.6) * 0.08;
        const ly = -0.48 + Math.cos(t * 0.5) * 0.06;
        const lz = 0.74;
        const diff = Math.max(0, dx * lx + dy * ly + nz * lz);
        // Sculptural shadow side becomes denser in Arctic blue, bright crown fades to crisp white
        const rim = Math.pow(1 - nz, 2.2) * 0.32;
        const edgeFade = clamp01((0.92 - r2) * 5.5);
        return clamp01(((1 - diff) * 0.88 + rim) * edgeFade);
      }

      if (variant === "divider") {
        // Tapered horizontal sparse-to-dense micro-accent fading gently on both ends
        const horiz = Math.sin(nx * Math.PI);
        const vert = fadeDirection === "top" ? ny : 1 - ny;
        const ripple = Math.sin(nx * Math.PI * 5 + t) * 0.08 + 0.92;
        return clamp01(Math.pow(horiz, 0.55) * Math.pow(vert, 1.35) * ripple * 0.95);
      }

      if (variant === "wave") {
        const w = organicWave(nx, t);
        const dist = fadeDirection === "top" ? 1 - ny : ny;
        return clamp01(Math.pow(clamp01(dist + w), 1.35));
      }

      // Default: "band" (Hero-to-content or directional dissolve)
      const w = organicWave(nx, t);
      let base = ny;
      if (fadeDirection === "bottom") base = 1 - ny + w;
      else if (fadeDirection === "top") base = ny + w;
      else if (fadeDirection === "left") base = 1 - nx + w;
      else if (fadeDirection === "right") base = nx + w;
      else if (fadeDirection === "diagonal") base = (1 - ny) * 0.65 + (1 - nx) * 0.35 + w;
      else if (fadeDirection === "radial") {
        const dx = (nx - 0.5) * 2;
        const dy = (ny - 0.5) * 2;
        base = 1 - Math.sqrt(dx * dx + dy * dy);
      }
      return clamp01(Math.pow(clamp01(base), 1.45));
    };

    const draw = () => {
      if (cols <= 0 || rows <= 0) return;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (background === "transparent") {
        ctx.clearRect(0, 0, width, height);
      } else {
        ctx.fillStyle = background;
        ctx.fillRect(0, 0, width, height);
      }

      const ptr = pointerRef.current;
      const isHalftone = patternType === "halftone";
      const colorCount = paletteRgb.length;

      // Batch pixels by quantized palette color to minimize fillStyle switches
      const buckets: number[][] = Array.from({ length: colorCount }, () => []);
      const whiteCutout: number[] = [];

      for (let y = 0; y < rows; y++) {
        const ny = (y + 0.5) / rows;
        for (let x = 0; x < cols; x++) {
          const nx = (x + 0.5) / cols;

          let ptrBoost = 0;
          if (interactive && ptr.active && variant !== "torus") {
            const dx = nx - ptr.x;
            const dy = (ny - ptr.y) * (height / Math.max(1, width));
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < 0.22) {
              ptrBoost = (1 - dist / 0.22) * 0.14 * Math.cos(dist * 26 - phase * 2.5);
            }
          }

          if (variant === "wordmark" && wordmarkMask) {
            const alpha = wordmarkMask[y * cols + x] / 255;
            const inText = alpha > 0.42;

            // Gentle architectural horizon wave rising cleanly across the lower half
            const horizonY = 0.56 + organicWave(nx, phase) * 0.72;
            const bgDepth = clamp01((ny - (horizonY - 0.28)) / (1 - (horizonY - 0.28)));
            const bgVal = clamp01(Math.pow(bgDepth, 1.55) * density + ptrBoost);
            const thr = bayerThreshold(x, y, patternType);

            if (maskMode === "cutout") {
              if (!inText && bgVal > thr) {
                const cIdx = Math.min(colorCount - 1, Math.floor(clamp01(bgVal * intensity) * colorCount));
                buckets[cIdx].push(x, y, bgVal);
              }
            } else if (maskMode === "fill") {
              if (inText) {
                // Stippled blue typography growing denser toward the bottom
                const letterVal = clamp01((0.26 + ny * 0.74) * density + ptrBoost);
                if (letterVal > thr) {
                  const cIdx = Math.min(colorCount - 1, Math.floor(clamp01(letterVal * intensity) * colorCount));
                  buckets[cIdx].push(x, y, letterVal);
                }
              }
            } else {
              // Signature "horizon-invert":
              // - Above the horizon: wordmark is rendered in crisp Arctic Bayer blue pixels on white
              // - Below the horizon: rising sparse-to-dense Arctic Bayer field surrounds negative-space white wordmark cutouts
              const belowHorizon = ny > horizonY;
              if (inText) {
                if (!belowHorizon) {
                  // Sparse at top of letterform -> dense approaching the horizon
                  const letterProgress = clamp01((ny - 0.06) / Math.max(0.1, horizonY - 0.06));
                  const letterVal = clamp01((0.24 + Math.pow(letterProgress, 0.92) * 0.74) * density + ptrBoost);
                  if (letterVal > thr) {
                    const cIdx = Math.min(
                      colorCount - 1,
                      Math.floor(clamp01((0.25 + letterProgress * 0.75) * intensity) * colorCount)
                    );
                    buckets[cIdx].push(x, y, letterVal);
                  }
                } else {
                  // Clean negative-space white cutout inside the rising dense blue dither field
                  // Keep delicate feathering right along the transition crest
                  const crestDist = clamp01((ny - horizonY) / 0.14);
                  if (crestDist < 0.75 && 1 - crestDist > thr * 1.15) {
                    buckets[Math.min(colorCount - 1, 1)].push(x, y, 0.35);
                  } else {
                    whiteCutout.push(x, y);
                  }
                }
              } else if (bgVal > thr) {
                const cIdx = Math.min(
                  colorCount - 1,
                  Math.floor(clamp01(bgVal * intensity) * colorCount)
                );
                buckets[cIdx].push(x, y, bgVal);
              }
            }
            continue;
          }

          const rawVal = sampleField(nx, ny, phase, ptr);
          const val = clamp01(rawVal * density + ptrBoost);
          if (val <= 0.008) continue;

          if (isHalftone) {
            const radius = clamp01(Math.pow(val, 0.85)) * (cell * 0.52);
            if (radius > 0.38) {
              const cIdx = Math.min(colorCount - 1, Math.floor(clamp01(val * intensity) * colorCount));
              buckets[cIdx].push(x, y, radius);
            }
          } else {
            const thr = bayerThreshold(x, y, patternType);
            if (val > thr) {
              const cIdx = Math.min(colorCount - 1, Math.floor(clamp01(val * intensity) * colorCount));
              buckets[cIdx].push(x, y, val);
            }
          }
        }
      }

      // Paint ordered color buckets
      for (let cIdx = 0; cIdx < colorCount; cIdx++) {
        const pts = buckets[cIdx];
        if (pts.length === 0) continue;
        const [r, g, b] = paletteRgb[cIdx];
        ctx.fillStyle = `rgb(${r} ${g} ${b})`;
        if (isHalftone) {
          ctx.beginPath();
          for (let i = 0; i < pts.length; i += 3) {
            const cx = pts[i] * cell + cell * 0.5;
            const cy = pts[i + 1] * cell + cell * 0.5;
            const rad = pts[i + 2];
            ctx.moveTo(cx + rad, cy);
            ctx.arc(cx, cy, rad, 0, Math.PI * 2);
          }
          ctx.fill();
        } else {
          // Draw crisp square dither pixels with subtle micro-gap on larger cells
          const drawSize = cell >= 4 ? cell - 0.5 : cell;
          for (let i = 0; i < pts.length; i += 3) {
            ctx.fillRect(pts[i] * cell, pts[i + 1] * cell, drawSize, drawSize);
          }
        }
      }

      if (whiteCutout.length > 0) {
        ctx.fillStyle = "#ffffff";
        for (let i = 0; i < whiteCutout.length; i += 2) {
          ctx.fillRect(whiteCutout[i] * cell, whiteCutout[i + 1] * cell, cell, cell);
        }
      }

      dirty = false;
    };

    // Wait for Geist font load if wordmark so typography never renders with fallback glyph width
    let fontCancelled = false;
    if (variant === "wordmark" && typeof document !== "undefined" && document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!fontCancelled) resize();
      });
    }

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);

    const io = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? true;
        if (inView && canAnimate && !rafId) {
          lastTime = performance.now();
          rafId = requestAnimationFrame(tick);
        }
      },
      { rootMargin: "120px" }
    );
    io.observe(wrap);

    const tick = (now: number) => {
      rafId = 0;
      if (!inView || !canAnimate) return;
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (animationSpeed > 0 || pointerRef.current.active) {
        phase += dt * Math.max(0.18, animationSpeed) * 1.4;
        dirty = true;
      }
      if (dirty) draw();
      if (animationSpeed > 0 || pointerRef.current.active) {
        rafId = requestAnimationFrame(tick);
      }
    };

    if (canAnimate && animationSpeed > 0) {
      lastTime = performance.now();
      rafId = requestAnimationFrame(tick);
    }

    const onPointerMove = (e: PointerEvent) => {
      if (!interactive || !canAnimate) return;
      const rect = wrap.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      pointerRef.current = {
        x: (e.clientX - rect.left) / rect.width,
        y: (e.clientY - rect.top) / rect.height,
        active: true,
      };
      dirty = true;
      if (!rafId && inView) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };

    const onPointerLeave = () => {
      if (!interactive) return;
      pointerRef.current.active = false;
      dirty = true;
      draw();
    };

    if (interactive) {
      wrap.addEventListener("pointermove", onPointerMove);
      wrap.addEventListener("pointerleave", onPointerLeave);
    }

    return () => {
      fontCancelled = true;
      ro.disconnect();
      io.disconnect();
      if (rafId) cancelAnimationFrame(rafId);
      if (interactive) {
        wrap.removeEventListener("pointermove", onPointerMove);
        wrap.removeEventListener("pointerleave", onPointerLeave);
      }
    };
  }, [
    paletteRgb,
    background,
    pixelSize,
    density,
    intensity,
    fadeDirection,
    patternType,
    variant,
    text,
    maskMode,
    animationSpeed,
    interactive,
  ]);

  return (
    <div
      ref={wrapRef}
      className={className}
      style={{
        position: "relative",
        opacity,
        ...style,
      }}
      role={ariaLabel ? "img" : undefined}
      aria-label={ariaLabel}
      aria-hidden={ariaLabel ? undefined : true}
    >
      <canvas
        ref={canvasRef}
        style={{
          display: "block",
          width: "100%",
          height: "100%",
          imageRendering: "pixelated",
        }}
      />
    </div>
  );
}
