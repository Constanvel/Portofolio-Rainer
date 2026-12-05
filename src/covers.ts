import { useEffect, useState } from 'react';
import type { Project } from './content';

const PAPER = '#F5F1E8';
const INK = '#191917';
const VERMILION = '#ED4928';
const SCHEMES = [
  { bg: INK, fg: PAPER, ring: VERMILION },
  { bg: VERMILION, fg: INK, ring: PAPER },
  { bg: PAPER, fg: INK, ring: VERMILION },
];

function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number) {
  const lines: string[] = [];
  let line = '';
  for (const word of text.split(/\s+/)) {
    const next = line ? `${line} ${word}` : word;
    if (line && ctx.measureText(next).width > maxWidth) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

/** Sampul tipografis dari judul asli proyek (untuk proyek tanpa screenshot). */
function drawCover(title: string, index: number) {
  const W = 1600;
  const H = 1000;
  const pad = 96;
  const { bg, fg, ring } = SCHEMES[index % SCHEMES.length];
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Busur besar terpotong tepi kanan atas.
  ctx.strokeStyle = ring;
  ctx.lineWidth = 28;
  ctx.beginPath();
  ctx.arc(W * 0.92, H * 0.08, H * 0.62, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = fg;
  ctx.font = '600 34px "Instrument Sans Variable", sans-serif';
  ctx.textBaseline = 'top';
  ctx.fillText(`KARYA ${String(index + 1).padStart(2, '0')}`, pad, pad);

  // Judul: kecilkan sampai muat maksimal 3 baris.
  let size = 210;
  let lines: string[] = [];
  do {
    ctx.font = `400 ${size}px "Archivo Black", sans-serif`;
    lines = wrapLines(ctx, title, W - pad * 2);
    size -= 8;
  } while ((lines.length > 3 || lines.some(l => ctx.measureText(l).width > W - pad * 2)) && size > 60);
  const lineHeight = (size + 8) * 0.98;
  ctx.textBaseline = 'alphabetic';
  lines.forEach((l, i) => ctx.fillText(l, pad - 6, H - pad - (lines.length - 1 - i) * lineHeight));

  return canvas.toDataURL('image/webp', 0.92);
}

/** Mengembalikan src gambar per proyek (screenshot atau sampul), null selama font dimuat. */
export function useCovers(projects: Project[]) {
  const [srcs, setSrcs] = useState<string[] | null>(null);
  useEffect(() => {
    let cancelled = false;
    Promise.all([
      document.fonts.load('400 100px "Archivo Black"'),
      document.fonts.load('600 34px "Instrument Sans Variable"'),
    ])
      .catch(() => undefined)
      .then(() => {
        if (cancelled) return;
        setSrcs(projects.map((p, i) => p.image || drawCover(p.title, i)));
      });
    return () => {
      cancelled = true;
    };
  }, [projects]);
  return srcs;
}
