import { useEffect, useState } from 'react';
import type { Project } from './content';

const SCHEMES = [
  { bg: '#191E1C', fg: '#F0F2ED', ring: '#B6D8C1' },
  { bg: '#B6D8C1', fg: '#101413', ring: '#101413' },
  { bg: '#2A3330', fg: '#F0F2ED', ring: '#B3BCB6' },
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

/** Sampul tipografis dari judul asli proyek (untuk proyek tanpa screenshot); warna khusus lewat `cover`. */
function drawCover(p: Project, index: number) {
  const title = p.title;
  const W = 1600;
  const H = 1000;
  const pad = 96;
  const { bg, fg, ring } = p.cover ?? SCHEMES[index % SCHEMES.length];
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Lingkaran tipis konsentris terpotong tepi kanan atas.
  ctx.strokeStyle = ring;
  ctx.lineWidth = 3;
  for (let r = 0; r < 4; r++) {
    ctx.globalAlpha = 0.7 - r * 0.15;
    ctx.beginPath();
    ctx.arc(W * 0.95, H * 0.05, H * (0.42 + r * 0.12), 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  ctx.fillStyle = fg;
  ctx.font = '600 34px "Instrument Sans Variable", sans-serif';
  ctx.letterSpacing = '4px';
  ctx.textBaseline = 'top';
  ctx.fillText(p.cover?.label ?? `KARYA ${String(index + 1).padStart(2, '0')}`, pad, pad);

  // Judul: kecilkan sampai muat maksimal 3 baris.
  let size = 210;
  let lines: string[] = [];
  do {
    ctx.font = `600 ${size}px "Instrument Sans Variable", sans-serif`;
    ctx.letterSpacing = `${-size * 0.04}px`;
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
      document.fonts.load('600 34px "Instrument Sans Variable"'),
    ])
      .catch(() => undefined)
      .then(() => {
        if (cancelled) return;
        setSrcs(projects.map((p, i) => p.image || drawCover(p, i)));
      });
    return () => {
      cancelled = true;
    };
  }, [projects]);
  return srcs;
}
