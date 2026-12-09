"use client";

import * as React from "react";

/**
 * Reusable Arctic Dither Graphic Component (High-Performance Pixel-Buffer Engine)
 *
 * Implements mathematical Ordered Bayer Matrix (4x4 / 8x8), Halftone Dot Matrix,
 * and Stipple dithering using reusable typed pixel buffers (Uint32Array ImageData)
 * and analytical SDF gradients for <1ms per-frame rendering.
 *
 * Performance & Accessibility:
 * - Zero per-frame array allocations and zero thousands-of-fillRect/arc DOM/Canvas calls.
 * - Precomputed column wave/ridge LUTs and analytical torus normals.
 * - Throttled ambient frame pacing (~20fps ambient, ~30fps interactive pointer).
 * - Automatically pauses via IntersectionObserver, Page Visibility, and hero-backdrop-state.
 * - Honors `prefers-reduced-motion: reduce` and low-core device fallback.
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
  /** Enable subtle pointer ripple when hovered (wordmark / sphere / torus). */
  interactive?: boolean;
  /** Pause automatically when the Hero backdrop fades out. */
  pauseOnHeroHide?: boolean;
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
const BAYER_4 = new Float32Array(
  [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5,
  ].map((v) => (v + 0.5) / 16)
);

// Normalized 8x8 Bayer matrix (values in [0, 1))
const BAYER_8 = new Float32Array(
  [
    0, 32, 8, 40, 2, 34, 10, 42,
    48, 16, 56, 24, 50, 18, 58, 26,
    12, 44, 4, 36, 14, 46, 6, 38,
    60, 28, 52, 20, 62, 30, 54, 22,
    3, 35, 11, 43, 1, 33, 9, 41,
    51, 19, 59, 27, 49, 17, 57, 25,
    15, 47, 7, 39, 13, 45, 5, 37,
    63, 31, 55, 23, 61, 29, 53, 21,
  ].map((v) => (v + 0.5) / 64)
);

// Detect host endianness once for direct Uint32Array RGBA packing
const IS_LITTLE_ENDIAN = (() => {
  const buf = new ArrayBuffer(4);
  new Uint32Array(buf)[0] = 0x0a0b0c0d;
  return new Uint8Array(buf)[0] === 0x0d;
})();

function packRgba(r: number, g: number, b: number, a = 255): number {
  if (IS_LITTLE_ENDIAN) {
    return ((a & 255) << 24) | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255);
  }
  return ((r & 255) << 24) | ((g & 255) << 16) | ((b & 255) << 8) | (a & 255);
}

const WHITE_PACKED = packRgba(255, 255, 255, 255);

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

/** Smooth deterministic wave helper */
function organicWave(nx: number, phase: number): number {
  return (
    Math.sin(nx * 6.7544242 + phase) * 0.048 +
    Math.cos(nx * 13.8230077 - phase * 0.7) * 0.022 +
    Math.sin(nx * 2.8274334 + 0.6) * 0.03
  );
}

/** Builds a binary alpha bitmap of the wordmark centered & scaled to fit container cleanly */
function buildWordmarkMask(text: string, cols: number, rows: number): Uint8Array {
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

  const baseFont = rows * 0.92;
  const fontFamily = "'Geist', system-ui, -apple-system, 'Segoe UI', sans-serif";
  ctx.font = `800 ${baseFont}px ${fontFamily}`;
  const metrics = ctx.measureText(text);
  const measuredW = Math.max(1, metrics.width);
  const targetW = cols * 0.955;
  const scale = Math.min(1, targetW / measuredW);
  const finalSize = Math.max(12, Math.floor(baseFont * scale));

  ctx.font = `800 ${finalSize}px ${fontFamily}`;
  ctx.fillText(text, cols / 2, rows * 0.54);

  const img = ctx.getImageData(0, 0, cols, rows).data;
  for (let i = 0; i < cols * rows; i++) {
    mask[i] = img[i * 4 + 3];
  }
  return mask;
}

/** Precomputes crisp antialiased circular dot alpha masks for halftone levels */
function buildHalftoneMasks(cellPx: number, levels: number): Uint8Array[] {
  const masks: Uint8Array[] = [];
  const half = cellPx * 0.5;
  for (let lv = 1; lv <= levels; lv++) {
    const r = (lv / levels) * (cellPx * 0.52);
    const mask = new Uint8Array(cellPx * cellPx);
    for (let py = 0; py < cellPx; py++) {
      const dy = py + 0.5 - half;
      for (let px = 0; px < cellPx; px++) {
        const dx = px + 0.5 - half;
        const dist = Math.sqrt(dx * dx + dy * dy);
        // 1px soft edge anti-aliasing inside the cell
        const a = clamp01(r + 0.5 - dist);
        mask[py * cellPx + px] = Math.round(a * 255);
      }
    }
    masks.push(mask);
  }
  return masks;
}

export default React.memo(function DitheredGraphic({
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
  pauseOnHeroHide = false,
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

  const paletteKey = Array.isArray(color) ? color.join(",") : color;
  const paletteRgb = React.useMemo(() => {
    const list = Array.isArray(color) ? color : [color];
    return list.map(hexToRgb);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paletteKey]);

  const palettePacked = React.useMemo(
    () => new Uint32Array(paletteRgb.map(([r, g, b]) => packRgba(r, g, b, 255))),
    [paletteRgb]
  );

  React.useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext("2d", { alpha: background === "transparent" });
    if (!ctx) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const lowEndDevice =
      typeof navigator !== "undefined" &&
      typeof navigator.hardwareConcurrency === "number" &&
      navigator.hardwareConcurrency <= 2;

    const canAnimate = !prefersReduced && !lowEndDevice && (animationSpeed > 0 || interactive);
    const isHalftone = patternType === "halftone";
    const bgPacked =
      background === "transparent"
        ? 0
        : (() => {
            const [r, g, b] = hexToRgb(background);
            return packRgba(r, g, b, 255);
          })();

    // Reusable offscreen grid buffer for Bayer / Stipple (1 pixel per dither cell -> blitted crisp!)
    const gridCanvas = document.createElement("canvas");
    const gridCtx = gridCanvas.getContext("2d");
    let gridImageData: ImageData | null = null;
    let gridU32: Uint32Array | null = null;

    // Reusable full-pixel buffer + circular dot LUTs for Halftone
    let halftoneImageData: ImageData | null = null;
    let halftoneU32: Uint32Array | null = null;
    let halftoneMasks: Uint8Array[] = [];
    const HALFTONE_LEVELS = 6;
    let halftoneCellPx = 4;

    // Reusable column LUTs so wave/ridge trig is computed O(cols) instead of O(cols * rows)
    let colLutA = new Float32Array(0);
    let colLutB = new Float32Array(0);
    let colLutC = new Float32Array(0);
    let colLutD = new Float32Array(0);

    let width = 0;
    let height = 0;
    let cols = 0;
    let rows = 0;
    let cell = Math.max(2, Math.round(pixelSize));
    let wordmarkMask: Uint8Array | null = null;
    let inView = false;
    let hasPainted = false;
    let heroPaused = false;
    let rafId = 0;
    let phase = 0;
    let lastTime = 0;
    let lastDrawTime = 0;
    let dirty = true;
    let wrapRect: DOMRect | null = null;

    // Ambient drift renders cleanly at ~20fps (50ms); interactive hover responds at ~30fps (33ms)
    const AMBIENT_FRAME_MS = 50;
    const INTERACTIVE_FRAME_MS = 33;

    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      wrapRect = rect;
      const nextW = Math.max(1, Math.round(rect.width));
      const nextH = Math.max(1, Math.round(rect.height));
      if (nextW === width && nextH === height && gridImageData) return;

      width = nextW;
      height = nextH;
      cell = Math.max(2, Math.round(pixelSize));
      // On wide halftone bands, keep cell crisp at >=4px for optimal fill while preserving fine dot aesthetic
      if (isHalftone && width >= 900 && cell < 4) {
        cell = 4;
      }

      cols = Math.ceil(width / cell);
      rows = Math.ceil(height / cell);

      if (colLutA.length < cols) {
        colLutA = new Float32Array(cols);
        colLutB = new Float32Array(cols);
        colLutC = new Float32Array(cols);
        colLutD = new Float32Array(cols);
      }

      if (isHalftone) {
        // Halftone renders into a crisp 1:1 CSS-pixel buffer (or 1.5x max on compact surfaces)
        const scale = width > 700 ? 1 : Math.min(1.5, window.devicePixelRatio || 1);
        halftoneCellPx = Math.max(3, Math.round(cell * scale));
        const bw = cols * halftoneCellPx;
        const bh = rows * halftoneCellPx;
        canvas.width = bw;
        canvas.height = bh;
        halftoneImageData = ctx.createImageData(bw, bh);
        halftoneU32 = new Uint32Array(halftoneImageData.data.buffer);
        halftoneMasks = buildHalftoneMasks(halftoneCellPx, HALFTONE_LEVELS);
      } else {
        // Bayer / Stipple: canvas resolution equals exact logical cell grid (crisp integer scaling via CSS image-rendering: pixelated)
        canvas.width = cols;
        canvas.height = rows;
        gridCanvas.width = cols;
        gridCanvas.height = rows;
        if (gridCtx) {
          gridImageData = gridCtx.createImageData(cols, rows);
          gridU32 = new Uint32Array(gridImageData.data.buffer);
        }
      }

      if (variant === "wordmark") {
        wordmarkMask = buildWordmarkMask(text, cols, rows);
      } else {
        wordmarkMask = null;
      }

      dirty = true;
      hasPainted = true;
      draw();
    };

    const stampHalftoneDot = (
      u32: Uint32Array,
      stride: number,
      gx: number,
      gy: number,
      levelIdx: number,
      r: number,
      g: number,
      b: number
    ) => {
      const mask = halftoneMasks[levelIdx];
      const cp = halftoneCellPx;
      const baseX = gx * cp;
      const baseY = gy * cp;
      for (let py = 0; py < cp; py++) {
        const rowOff = (baseY + py) * stride + baseX;
        const mOff = py * cp;
        for (let px = 0; px < cp; px++) {
          const a = mask[mOff + px];
          if (a === 0) continue;
          u32[rowOff + px] = packRgba(r, g, b, a);
        }
      }
    };

    const draw = () => {
      if (cols <= 0 || rows <= 0) return;
      const ptr = pointerRef.current;
      const colorCount = palettePacked.length;
      const invCols = 1 / cols;
      const invRows = 1 / rows;
      const aspectRatio = height / Math.max(1, width);
      const isBayer4 = patternType === "bayer4";
      const isStipple = patternType === "stipple";
      const usePtrRipple = interactive && ptr.active && variant !== "torus";

      // Hoist per-frame rotation / lighting constants OUTSIDE pixel loops
      let cx = 0, snx = 0, cy = 0, sny = 0;
      let spLx = -0.45, spLy = -0.48;
      if (variant === "torus") {
        const tiltX = interactive && ptr.active ? (ptr.x - 0.5) * 0.55 : 0;
        const tiltY = interactive && ptr.active ? (ptr.y - 0.5) * 0.45 : 0;
        const rotX = 0.72 + Math.sin(phase * 0.55) * 0.14 + tiltY;
        const rotY = Math.cos(phase * 0.42) * 0.22 + tiltX;
        cx = Math.cos(rotX);
        snx = Math.sin(rotX);
        cy = Math.cos(rotY);
        sny = Math.sin(rotY);
      } else if (variant === "sphere") {
        spLx = -0.45 + Math.sin(phase * 0.6) * 0.08;
        spLy = -0.48 + Math.cos(phase * 0.5) * 0.06;
      } else if (variant === "flow") {
        for (let x = 0; x < cols; x++) {
          const nx = (x + 0.5) * invCols;
          colLutA[x] =
            0.46 +
            Math.sin(nx * 6.9115038 + phase * 0.75) * 0.16 +
            Math.cos(nx * 12.8805299 - phase * 0.45) * 0.07;
          colLutB[x] =
            0.62 +
            Math.cos(nx * 5.969026 - phase * 0.55) * 0.14 +
            Math.sin(nx * 10.9955743 + phase * 0.3) * 0.05;
        }
      } else if (variant === "topography") {
        for (let x = 0; x < cols; x++) {
          const nx = (x + 0.5) * invCols;
          colLutA[x] = 0.24 + Math.sin(nx * 5.2 + phase * 0.4) * 0.055 + Math.cos(nx * 11.4 - phase * 0.25) * 0.025;
          colLutB[x] = 0.44 + Math.sin(nx * 4.4 + 1.3 - phase * 0.32) * 0.065 + Math.sin(nx * 9.8 + 0.7) * 0.028;
          colLutC[x] = 0.66 + Math.cos(nx * 5.8 + 2.1 + phase * 0.28) * 0.055 + Math.sin(nx * 12.2 - 0.5) * 0.022;
          colLutD[x] = Math.pow(clamp01(Math.sin(nx * Math.PI)), 0.35);
        }
      } else if (variant === "divider") {
        for (let x = 0; x < cols; x++) {
          const nx = (x + 0.5) * invCols;
          colLutA[x] = Math.pow(Math.sin(nx * Math.PI), 0.55) * (Math.sin(nx * Math.PI * 5 + phase) * 0.08 + 0.92) * 0.95;
        }
      } else if (variant === "wordmark") {
        for (let x = 0; x < cols; x++) {
          const nx = (x + 0.5) * invCols;
          colLutA[x] = 0.56 + organicWave(nx, phase) * 0.72;
        }
      } else if (variant === "wave" || variant === "band") {
        for (let x = 0; x < cols; x++) {
          const nx = (x + 0.5) * invCols;
          colLutA[x] = organicWave(nx, phase);
        }
      }

      if (isHalftone) {
        if (!halftoneImageData || !halftoneU32) return;
        halftoneU32.fill(bgPacked);
        const stride = cols * halftoneCellPx;

        for (let y = 0; y < rows; y++) {
          const ny = (y + 0.5) * invRows;
          const flowBase =
            variant === "flow"
              ? (fadeDirection === "top" ? Math.pow(ny, 1.35) : Math.pow(1 - ny, 1.25)) * 0.42
              : 0;
          const divVert = variant === "divider" ? Math.pow(fadeDirection === "top" ? ny : 1 - ny, 1.35) : 0;

          for (let x = 0; x < cols; x++) {
            const nx = (x + 0.5) * invCols;
            let rawVal = 0;

            if (variant === "flow") {
              const dA = (ny - colLutA[x]) * 4.1666667;
              const dB = (ny - colLutB[x]) * 3.5714286;
              const bandA = dA * dA < 9 ? Math.exp(-(dA * dA)) : 0;
              const bandB = dB * dB < 9 ? Math.exp(-(dB * dB)) : 0;
              rawVal = clamp01((bandA * 0.62 + bandB * 0.48) * 0.68 + flowBase);
            } else if (variant === "divider") {
              rawVal = clamp01(colLutA[x] * divVert);
            } else if (variant === "wave") {
              const dist = fadeDirection === "top" ? 1 - ny : ny;
              rawVal = clamp01(Math.pow(clamp01(dist + colLutA[x]), 1.35));
            } else {
              const w = colLutA[x];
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
              rawVal = clamp01(Math.pow(clamp01(base), 1.45));
            }

            const val = clamp01(rawVal * density);
            if (val <= 0.06) continue;

            const level = Math.min(
              HALFTONE_LEVELS - 1,
              Math.floor(Math.pow(val, 0.85) * HALFTONE_LEVELS)
            );
            const cIdx = Math.min(colorCount - 1, Math.floor(clamp01(val * intensity) * colorCount));
            const [r, g, b] = paletteRgb[cIdx];
            stampHalftoneDot(halftoneU32, stride, x, y, level, r, g, b);
          }
        }
        ctx.putImageData(halftoneImageData, 0, 0);
        dirty = false;
        return;
      }

      // Bayer / Stipple path -> direct Uint32Array write, single putImageData blit
      if (!gridImageData || !gridU32) return;
      gridU32.fill(bgPacked);

      for (let y = 0; y < rows; y++) {
        const ny = (y + 0.5) * invRows;
        const rowOff = y * cols;
        const bayerRow = isBayer4 ? (y & 3) << 2 : (y & 7) << 3;
        const divVert = variant === "divider" ? Math.pow(fadeDirection === "top" ? ny : 1 - ny, 1.35) : 0;
        const flowBase =
          variant === "flow"
            ? (fadeDirection === "top" ? Math.pow(ny, 1.35) : Math.pow(1 - ny, 1.25)) * 0.42
            : 0;
        const sy = (ny - 0.5) * 2;
        const sy2 = sy * sy;

        for (let x = 0; x < cols; x++) {
          const nx = (x + 0.5) * invCols;
          const thr = isStipple
            ? (() => {
                const n = 52.9829189 * ((0.06711056 * x + 0.00583715 * y) % 1);
                return n - Math.floor(n);
              })()
            : isBayer4
              ? BAYER_4[bayerRow | (x & 3)]
              : BAYER_8[bayerRow | (x & 7)];

          let ptrBoost = 0;
          if (usePtrRipple) {
            const dx = nx - ptr.x;
            const dy = (ny - ptr.y) * aspectRatio;
            const d2 = dx * dx + dy * dy;
            if (d2 < 0.0484) {
              const dist = Math.sqrt(d2);
              ptrBoost = (1 - dist / 0.22) * 0.14 * Math.cos(dist * 26 - phase * 2.5);
            }
          }

          if (variant === "wordmark" && wordmarkMask) {
            const inText = wordmarkMask[rowOff + x] > 107;
            const horizonY = colLutA[x];
            const bgSpan = 1 - (horizonY - 0.28);
            const bgDepth = clamp01((ny - (horizonY - 0.28)) / bgSpan);
            const bgVal = clamp01(Math.pow(bgDepth, 1.55) * density + ptrBoost);

            if (maskMode === "cutout") {
              if (!inText && bgVal > thr) {
                const cIdx = Math.min(colorCount - 1, Math.floor(clamp01(bgVal * intensity) * colorCount));
                gridU32[rowOff + x] = palettePacked[cIdx];
              }
            } else if (maskMode === "fill") {
              if (inText) {
                const letterVal = clamp01((0.26 + ny * 0.74) * density + ptrBoost);
                if (letterVal > thr) {
                  const cIdx = Math.min(colorCount - 1, Math.floor(clamp01(letterVal * intensity) * colorCount));
                  gridU32[rowOff + x] = palettePacked[cIdx];
                }
              }
            } else {
              const belowHorizon = ny > horizonY;
              if (inText) {
                if (!belowHorizon) {
                  const letterProgress = clamp01((ny - 0.06) / Math.max(0.1, horizonY - 0.06));
                  const letterVal = clamp01((0.24 + Math.pow(letterProgress, 0.92) * 0.74) * density + ptrBoost);
                  if (letterVal > thr) {
                    const cIdx = Math.min(
                      colorCount - 1,
                      Math.floor(clamp01((0.25 + letterProgress * 0.75) * intensity) * colorCount)
                    );
                    gridU32[rowOff + x] = palettePacked[cIdx];
                  }
                } else {
                  const crestDist = clamp01((ny - horizonY) * 7.142857);
                  if (crestDist < 0.75 && 1 - crestDist > thr * 1.15) {
                    gridU32[rowOff + x] = palettePacked[Math.min(colorCount - 1, 1)];
                  } else {
                    gridU32[rowOff + x] = WHITE_PACKED;
                  }
                }
              } else if (bgVal > thr) {
                const cIdx = Math.min(colorCount - 1, Math.floor(clamp01(bgVal * intensity) * colorCount));
                gridU32[rowOff + x] = palettePacked[cIdx];
              }
            }
            continue;
          }

          let rawVal = 0;

          if (variant === "torus") {
            const sx = (nx - 0.5) * 2;
            if (sx * sx + sy2 > 0.96) continue;
            const R = 0.52;
            const tube = 0.25;
            let depth = -1.2;
            let hitX1 = 0, hitY2 = 0, hitZ2 = 0;
            let hit = false;

            for (let s = 0; s < 12; s++) {
              const x1 = sx * cy - depth * sny;
              const z1 = sx * sny + depth * cy;
              const y2 = sy * cx - z1 * snx;
              const z2 = sy * snx + z1 * cx;

              const radial = Math.sqrt(x1 * x1 + z2 * z2);
              const qx = radial - R;
              const d = Math.sqrt(qx * qx + y2 * y2) - tube;
              if (d < 0.01) {
                hit = true;
                hitX1 = x1;
                hitY2 = y2;
                hitZ2 = z2;
                break;
              }
              depth += d > 0.03 ? d * 0.9 : 0.035;
              if (depth > 1.2) break;
            }
            if (!hit) continue;

            // Exact analytical torus normal in rotated space -> rotate back to camera space (zero extra SDF evaluations!)
            const radial = Math.sqrt(hitX1 * hitX1 + hitZ2 * hitZ2) || 1;
            const invR = (radial - R) / radial;
            const lx = hitX1 * invR;
            const ly = hitY2;
            const lz = hitZ2 * invR;
            // Inverse X then inverse Y rotation back to view space
            const ry1 = ly * cx + lz * snx;
            const rz1 = -ly * snx + lz * cx;
            const gx = lx * cy + rz1 * sny;
            const gz = -lx * sny + rz1 * cy;
            const invLen = 1 / (Math.sqrt(gx * gx + ry1 * ry1 + gz * gz) || 1);
            const nx3 = gx * invLen;
            const ny3 = ry1 * invLen;
            const nz3 = gz * invLen;

            const diff = Math.max(0, nx3 * -0.42 + ny3 * -0.52 + nz3 * -0.74);
            const rimBase = 1 - Math.max(0, -nz3);
            const rim = rimBase * rimBase * 0.36;
            rawVal = clamp01((1 - diff) * 0.84 + rim + 0.08);
          } else if (variant === "topography") {
            const r0 = colLutA[x];
            const r1 = colLutB[x];
            const r2 = colLutC[x];
            const crestWeight =
              (ny > r0 ? clamp01(1 - (ny - r0) * 4.54545) * 0.34 : 0) +
              (ny > r1 ? clamp01(1 - (ny - r1) * 4.16667) * 0.56 : 0) +
              (ny > r2 ? clamp01(1 - (ny - r2) * 3.84615) * 0.86 : 0);
            rawVal = clamp01(crestWeight * colLutD[x]);
          } else if (variant === "flow") {
            const dA = (ny - colLutA[x]) * 4.1666667;
            const dB = (ny - colLutB[x]) * 3.5714286;
            const bandA = dA * dA < 9 ? Math.exp(-(dA * dA)) : 0;
            const bandB = dB * dB < 9 ? Math.exp(-(dB * dB)) : 0;
            rawVal = clamp01((bandA * 0.62 + bandB * 0.48) * 0.68 + flowBase);
          } else if (variant === "sphere") {
            const dx = (nx - 0.5) * 2;
            const r2 = dx * dx + sy2;
            if (r2 >= 0.92) continue;
            const nz = Math.sqrt(0.92 - r2);
            const diff = Math.max(0, dx * spLx + sy * spLy + nz * 0.74);
            const rim = Math.pow(1 - nz, 2.2) * 0.32;
            const edgeFade = clamp01((0.92 - r2) * 5.5);
            rawVal = clamp01(((1 - diff) * 0.88 + rim) * edgeFade);
          } else if (variant === "divider") {
            rawVal = clamp01(colLutA[x] * divVert);
          } else if (variant === "wave") {
            const dist = fadeDirection === "top" ? 1 - ny : ny;
            rawVal = clamp01(Math.pow(clamp01(dist + colLutA[x]), 1.35));
          } else {
            const w = colLutA[x];
            let base = ny;
            if (fadeDirection === "bottom") base = 1 - ny + w;
            else if (fadeDirection === "top") base = ny + w;
            else if (fadeDirection === "left") base = 1 - nx + w;
            else if (fadeDirection === "right") base = nx + w;
            else if (fadeDirection === "diagonal") base = (1 - ny) * 0.65 + (1 - nx) * 0.35 + w;
            else if (fadeDirection === "radial") {
              const dx = (nx - 0.5) * 2;
              base = 1 - Math.sqrt(dx * dx + sy2);
            }
            rawVal = clamp01(Math.pow(clamp01(base), 1.45));
          }

          const val = clamp01(rawVal * density + ptrBoost);
          if (val > thr && val > 0.008) {
            const cIdx = Math.min(colorCount - 1, Math.floor(clamp01(val * intensity) * colorCount));
            gridU32[rowOff + x] = palettePacked[cIdx];
          }
        }
      }

      ctx.putImageData(gridImageData, 0, 0);
      dirty = false;
    };

    const shouldRun = () =>
      inView &&
      canAnimate &&
      !document.hidden &&
      !(pauseOnHeroHide && heroPaused) &&
      (animationSpeed > 0 || pointerRef.current.active);

    const tick = (now: number) => {
      rafId = 0;
      if (!shouldRun()) return;
      rafId = requestAnimationFrame(tick);

      const minStep = pointerRef.current.active ? INTERACTIVE_FRAME_MS : AMBIENT_FRAME_MS;
      if (lastDrawTime !== 0 && now - lastDrawTime < minStep) return;

      const dt = lastTime === 0 ? 0.016 : Math.min(0.08, (now - lastTime) / 1000);
      lastTime = now;
      lastDrawTime = now;

      phase += dt * Math.max(0.18, animationSpeed) * 1.4;
      dirty = true;
      hasPainted = true;
      draw();
    };

    const syncLoop = () => {
      if (shouldRun()) {
        if (!rafId) {
          lastTime = performance.now();
          lastDrawTime = 0;
          rafId = requestAnimationFrame(tick);
        }
      } else if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    let fontCancelled = false;
    if (variant === "wordmark" && typeof document !== "undefined" && document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!fontCancelled && hasPainted && cols > 0 && rows > 0) {
          wordmarkMask = buildWordmarkMask(text, cols, rows);
          dirty = true;
          if (inView) draw();
        }
      });
    }

    // Only paint synchronously on mount if near the initial viewport; offscreen canvases defer until scrolled near
    const initialRect = wrap.getBoundingClientRect();
    if (initialRect.top < window.innerHeight + 320 && initialRect.bottom > -320) {
      inView = true;
      resize();
    }

    const ro = new ResizeObserver(() => {
      if (!hasPainted) return;
      wrapRect = wrap.getBoundingClientRect();
      resize();
    });
    ro.observe(wrap);

    const io = new IntersectionObserver(
      (entries) => {
        inView = entries[entries.length - 1]?.isIntersecting ?? false;
        if (inView) {
          if (!hasPainted) resize();
          else if (dirty) draw();
        }
        syncLoop();
      },
      { rootMargin: "260px 0px 260px 0px" }
    );
    io.observe(wrap);

    const onVisibility = () => syncLoop();
    const onHeroState = (e: Event) => {
      if (!pauseOnHeroHide) return;
      const detail = (e as CustomEvent<{ paused: boolean }>).detail;
      if (typeof detail?.paused === "boolean") {
        heroPaused = detail.paused;
        syncLoop();
      }
    };

    document.addEventListener("visibilitychange", onVisibility);
    if (pauseOnHeroHide) {
      window.addEventListener("hero-backdrop-state", onHeroState);
    }

    const onPointerEnter = () => {
      wrapRect = wrap.getBoundingClientRect();
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!interactive || !canAnimate) return;
      const rect = wrapRect || wrap.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      pointerRef.current = {
        x: (e.clientX - rect.left) / rect.width,
        y: (e.clientY - rect.top) / rect.height,
        active: true,
      };
      dirty = true;
      syncLoop();
    };

    const onPointerLeave = () => {
      if (!interactive) return;
      pointerRef.current.active = false;
      dirty = true;
      draw();
      syncLoop();
    };

    if (interactive) {
      wrap.addEventListener("pointerenter", onPointerEnter);
      wrap.addEventListener("pointermove", onPointerMove);
      wrap.addEventListener("pointerleave", onPointerLeave);
    }

    return () => {
      fontCancelled = true;
      document.removeEventListener("visibilitychange", onVisibility);
      if (pauseOnHeroHide) {
        window.removeEventListener("hero-backdrop-state", onHeroState);
      }
      ro.disconnect();
      io.disconnect();
      if (rafId) cancelAnimationFrame(rafId);
      if (interactive) {
        wrap.removeEventListener("pointerenter", onPointerEnter);
        wrap.removeEventListener("pointermove", onPointerMove);
        wrap.removeEventListener("pointerleave", onPointerLeave);
      }
    };
  }, [
    palettePacked,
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
    pauseOnHeroHide,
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
          imageRendering: patternType === "halftone" ? "auto" : "pixelated",
        }}
      />
    </div>
  );
});
