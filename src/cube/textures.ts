import * as THREE from 'three';
import { archive, contacts, identity, isValidLink, type Project } from '../content';

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function seededRandom(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise(resolve => {
    if (!src) {
      resolve(null);
      return;
    }
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function finalizeColorTexture(canvas: HTMLCanvasElement, anisotropy: number): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.encoding = THREE.sRGBEncoding;
  tex.anisotropy = anisotropy;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

function finalizeDataTexture(canvas: HTMLCanvasElement, repeat = 1): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.encoding = THREE.LinearEncoding;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat, repeat);
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

function heightToNormalCanvas(heightCanvas: HTMLCanvasElement, strength: number): HTMLCanvasElement {
  const w = heightCanvas.width;
  const h = heightCanvas.height;
  const src = heightCanvas.getContext('2d')!.getImageData(0, 0, w, h).data;
  const [outCanvas, outCtx] = makeCanvas(w, h);
  const outImg = outCtx.createImageData(w, h);
  const dst = outImg.data;

  const sample = (x: number, y: number) => src[(((y + h) % h) * w + ((x + w) % w)) * 4] / 255;

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const dx = (sample(x - 1, y) - sample(x + 1, y)) * strength;
      const dy = (sample(x, y - 1) - sample(x, y + 1)) * strength;
      const inv = 1 / Math.hypot(dx, dy, 1);
      const idx = (y * w + x) * 4;
      dst[idx] = Math.round((dx * inv * 0.5 + 0.5) * 255);
      dst[idx + 1] = Math.round((dy * inv * 0.5 + 0.5) * 255);
      dst[idx + 2] = Math.round((inv * 0.5 + 0.5) * 255);
      dst[idx + 3] = 255;
    }
  }
  outCtx.putImageData(outImg, 0, 0);
  return outCanvas;
}

function drawRoundedRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

/** Peta tekstur mikro keramik matte halus (linear data). */
export function createCeramicSurfaceMaps(): { normalMap: THREE.CanvasTexture; roughnessMap: THREE.CanvasTexture } {
  const size = 256;
  const rand = seededRandom(8123);
  const [hCanvas, hCtx] = makeCanvas(size, size);
  const [rCanvas, rCtx] = makeCanvas(size, size);

  hCtx.fillStyle = '#808080';
  hCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#c8c8c8'; // roughness ~0.78
  rCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < 6000; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const vH = Math.round(118 + rand() * 20);
    hCtx.fillStyle = `rgba(${vH},${vH},${vH},0.28)`;
    hCtx.fillRect(x, y, 2, 2);

    const vR = Math.round(186 + rand() * 34);
    rCtx.fillStyle = `rgba(${vR},${vR},${vR},0.2)`;
    rCtx.fillRect(x, y, 2, 2);
  }

  return {
    normalMap: finalizeDataTexture(heightToNormalCanvas(hCanvas, 0.45), 2),
    roughnessMap: finalizeDataTexture(rCanvas, 2),
  };
}

/** Bayangan lembut gelap di bawah kubus terbuka agar menyatu alami di atas latar grafit #0F1115. */
export function createGalleryShadowTexture(): THREE.CanvasTexture {
  const size = 512;
  const [canvas, ctx] = makeCanvas(size, size);
  ctx.clearRect(0, 0, size, size);

  ctx.save();
  ctx.translate(size * 0.52, size * 0.51);
  ctx.rotate(0.22);
  ctx.scale(1.16, 0.86);
  const wide = ctx.createRadialGradient(0, 0, size * 0.04, 0, 0, size * 0.35);
  wide.addColorStop(0, 'rgba(2, 3, 6, 0.56)');
  wide.addColorStop(0.4, 'rgba(3, 4, 8, 0.32)');
  wide.addColorStop(0.72, 'rgba(4, 6, 10, 0.1)');
  wide.addColorStop(1, 'rgba(4, 6, 10, 0)');
  ctx.fillStyle = wide;
  ctx.beginPath();
  ctx.arc(0, 0, size * 0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.translate(size * 0.495, size * 0.5);
  ctx.rotate(0.38);
  ctx.scale(1.02, 0.82);
  const core = ctx.createRadialGradient(0, 0, size * 0.02, 0, 0, size * 0.21);
  core.addColorStop(0, 'rgba(1, 2, 4, 0.72)');
  core.addColorStop(0.5, 'rgba(2, 3, 6, 0.38)');
  core.addColorStop(0.84, 'rgba(3, 5, 9, 0.08)');
  core.addColorStop(1, 'rgba(3, 5, 9, 0)');
  ctx.fillStyle = core;
  ctx.beginPath();
  ctx.arc(0, 0, size * 0.21, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.encoding = THREE.sRGBEncoding;
  tex.needsUpdate = true;
  return tex;
}

/**
 * SISI DEPAN · School Tour (SMK Telkom Purwokerto)
 * Peta kampus asli dari /works/smk-school-tour.webp tercetak bersih langsung di atas panel keramik putih matte.
 */
export function createSchoolTourPanelTexture(img: HTMLImageElement | null, anisotropy: number): THREE.CanvasTexture {
  const size = 1024;
  const [canvas, ctx] = makeCanvas(size, size);

  // Permukaan keramik putih lembut agar nyaman dilihat pada latar gelap tanpa mengurangi warna asli kampus
  ctx.fillStyle = '#eceef1';
  ctx.fillRect(0, 0, size, size);

  if (img && img.naturalWidth > 0) {
    const sw = img.naturalWidth;
    const sh = img.naturalHeight;

    // Crop lebih lega dan penuh agar atap merah, fasad terang, Lapangan Apel, dan bus merah mendominasi panel
    const cropX = sw * 0.06;
    const cropY = sh * 0.345;
    const cropW = sw * 0.66;
    const cropH = sh * 0.455;

    const padX = 24;
    const drawW = size - padX * 2;
    const drawH = Math.round(drawW * (cropH / cropW) * 1.14);
    const drawY = Math.round((size - drawH) * 0.52);

    ctx.drawImage(img, cropX, cropY, cropW, cropH, padX, drawY, drawW, drawH);

    // Bingkai tipis galeri & catatan mikro
    ctx.strokeStyle = 'rgba(22, 24, 28, 0.07)';
    ctx.lineWidth = 2;
    ctx.strokeRect(24, 24, size - 48, size - 48);

    ctx.fillStyle = '#5e6573';
    ctx.font = '500 22px "Geist", system-ui, sans-serif';
    ctx.textBaseline = 'middle';
    ctx.fillText('01 · SCHOOL TOUR', 48, 60);
    ctx.textAlign = 'right';
    ctx.fillText('SMK TELKOM PURWOKERTO', size - 48, 60);
    ctx.textAlign = 'left';

    ctx.fillStyle = '#5e6573';
    ctx.font = '400 21px "Geist", system-ui, sans-serif';
    ctx.fillText('12 pin fasilitas · navigasi seret, slider & keyboard', 48, size - 56);
  } else {
    ctx.fillStyle = '#c42428';
    ctx.fillRect(140, 420, 744, 150);
    ctx.fillStyle = '#16181c';
    ctx.font = '600 54px "Geist", system-ui, sans-serif';
    ctx.fillText('School Tour', 140, 340);
  }

  return finalizeColorTexture(canvas, anisotropy);
}

/**
 * SISI KANAN · HyTrack
 * Permukaan keramik matte dengan tiket antrean B-014 bernuansa sage segar & potongan keputusan
 * memisahkan waktu berangkat dan batas check-in dari aset asli /works/hytrack-antrean.webp.
 */
export function createHyTrackPanelTexture(img: HTMLImageElement | null, anisotropy: number): THREE.CanvasTexture {
  const size = 1024;
  const [canvas, ctx] = makeCanvas(size, size);

  ctx.fillStyle = '#eceef1';
  ctx.fillRect(0, 0, size, size);

  // Kartu tiket hijau sage lembut di tengah panel keramik (mengacu langsung pada mockup)
  const pad = 64;
  const cardW = size - pad * 2;
  const cardH = size - pad * 2;
  drawRoundedRect(ctx, pad, pad, cardW, cardH, 34);
  ctx.fillStyle = '#bdd6ae';
  ctx.fill();

  // Header tiket: HyTrack + penanda contoh anonim
  ctx.fillStyle = '#16181c';
  ctx.font = '600 66px "Geist", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('HyTrack', size / 2, pad + 124);

  ctx.fillStyle = '#3b4f3d';
  ctx.font = '500 24px "Geist", system-ui, sans-serif';
  ctx.fillText('TIKET ANTREAN · CONTOH ANONIM', size / 2, pad + 188);

  // Garis pemisah tipis
  ctx.strokeStyle = 'rgba(22, 24, 28, 0.16)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(pad + 64, pad + 236);
  ctx.lineTo(size - pad - 64, pad + 236);
  ctx.stroke();

  // Nomor antrean B-014 besar & sangat mudah terbaca pada sudut miring 3/4
  ctx.fillStyle = '#16181c';
  ctx.font = '600 226px "Geist", system-ui, sans-serif';
  ctx.fillText('B-014', size / 2, pad + 408);

  // Cuplikan kartu keputusan waktu berangkat vs check-in dari aset asli /works/hytrack-antrean.webp
  const callX = pad + 56;
  const callY = pad + 548;
  const callW = cardW - 112;
  const callH = 196;

  ctx.save();
  drawRoundedRect(ctx, callX, callY, callW, callH, 20);
  ctx.clip();
  if (img && img.naturalWidth > 0) {
    const sw = img.naturalWidth;
    const sh = img.naturalHeight;
    ctx.drawImage(img, sw * 0.258, sh * 0.692, sw * 0.484, sh * 0.145, callX, callY, callW, 132);
    ctx.fillStyle = '#f6e4bc';
    ctx.fillRect(callX, callY + 132, callW, callH - 132);
    ctx.fillStyle = '#4c3208';
    ctx.font = '600 26px "Geist", system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('Berangkat 12.20 · Batas check-in 12.45', callX + 28, callY + 165);
  } else {
    ctx.fillStyle = '#f6e4bc';
    ctx.fillRect(callX, callY, callW, callH);
    ctx.fillStyle = '#4c3208';
    ctx.textAlign = 'left';
    ctx.font = '600 34px "Geist", system-ui, sans-serif';
    ctx.fillText('Berangkat sebelum 12.20', callX + 28, callY + 66);
    ctx.font = '400 24px "Geist", system-ui, sans-serif';
    ctx.fillText('Check-in paling lambat 12.45', callX + 28, callY + 124);
  }
  ctx.restore();

  drawRoundedRect(ctx, callX, callY, callW, callH, 20);
  ctx.strokeStyle = 'rgba(130, 95, 34, 0.36)';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Strip kode batang tipis di dasar kartu (aksen grafis tiket fisik)
  const barY = pad + cardH - 96;
  const barH = 54;
  const rand = seededRandom(1402);
  let bx = pad + 88;
  const maxX = size - pad - 88;
  ctx.fillStyle = 'rgba(22, 24, 28, 0.72)';
  while (bx < maxX) {
    const bw = Math.round(3 + rand() * 8);
    if (bx + bw <= maxX) {
      ctx.fillRect(bx, barY, bw, barH);
    }
    bx += bw + Math.round(4 + rand() * 8);
  }

  return finalizeColorTexture(canvas, anisotropy);
}

/**
 * SISI KIRI · SAGARA Rumah Sunat Modern
 * Aset asli /works/sagara.webp ditata bersih langsung di atas permukaan keramik putih matte.
 */
export function createSagaraPanelTexture(img: HTMLImageElement | null, anisotropy: number): THREE.CanvasTexture {
  const size = 1024;
  const [canvas, ctx] = makeCanvas(size, size);

  ctx.fillStyle = '#eceef1';
  ctx.fillRect(0, 0, size, size);

  ctx.fillStyle = '#525866';
  ctx.font = '500 22px "Geist", system-ui, sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillText('04 · SAGARA', 56, 62);
  ctx.textAlign = 'right';
  ctx.fillText('RUMAH SUNAT MODERN', size - 56, 62);
  ctx.textAlign = 'left';

  if (img && img.naturalWidth > 0) {
    const sw = img.naturalWidth;
    const sh = img.naturalHeight;

    // 1. Hero biru layanan SAGARA
    ctx.save();
    drawRoundedRect(ctx, 56, 98, size - 112, 578, 28);
    ctx.clip();
    ctx.drawImage(img, sw * 0.104, sh * 0.232, sw * 0.396, sh * 0.468, 56, 98, size - 112, 578);
    ctx.restore();

    // 2. Strip kartu layanan & konsultasi dari bagian bawah aset asli
    ctx.save();
    drawRoundedRect(ctx, 56, 704, size - 112, 260, 24);
    ctx.clip();
    ctx.fillStyle = '#f2f6fb';
    ctx.fillRect(56, 704, size - 112, 260);
    ctx.drawImage(img, sw * 0.1, sh * 0.835, sw * 0.615, sh * 0.165, 56, 704, size - 112, 260);
    ctx.restore();

    drawRoundedRect(ctx, 56, 704, size - 112, 260, 24);
    ctx.strokeStyle = 'rgba(22, 24, 28, 0.1)';
    ctx.lineWidth = 2;
    ctx.stroke();
  } else {
    ctx.fillStyle = '#2d7bb0';
    drawRoundedRect(ctx, 56, 98, size - 112, 578, 28);
    ctx.fill();
  }

  return finalizeColorTexture(canvas, anisotropy);
}

/**
 * SISI BELAKANG · Arsip Karya
 * Lembar kontak 2×2 bergaya katalog galeri dari 4 aset proyek eksplorasi asli di src/content.ts.
 */
export function createArchivePanelTexture(
  imgs: (HTMLImageElement | null)[],
  anisotropy: number
): THREE.CanvasTexture {
  const size = 1024;
  const [canvas, ctx] = makeCanvas(size, size);

  ctx.fillStyle = '#eceef1';
  ctx.fillRect(0, 0, size, size);

  ctx.fillStyle = '#525866';
  ctx.font = '500 22px "Geist", system-ui, sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillText('03 · ARSIP KARYA', 56, 62);
  ctx.textAlign = 'right';
  ctx.fillText(`${archive.length} EKSPLORASI`, size - 56, 62);
  ctx.textAlign = 'left';

  const gap = 28;
  const pad = 56;
  const cellW = (size - pad * 2 - gap) / 2;
  const cellH = (size - pad - 104 - gap) / 2;

  archive.slice(0, 4).forEach((proj, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const x = pad + col * (cellW + gap);
    const y = 104 + row * (cellH + gap);

    drawRoundedRect(ctx, x, y, cellW, cellH, 18);
    ctx.fillStyle = '#f0f2f5';
    ctx.fill();
    ctx.strokeStyle = 'rgba(22, 24, 28, 0.1)';
    ctx.lineWidth = 2;
    ctx.stroke();

    const thumbH = cellH - 96;
    const img = imgs[idx];
    ctx.save();
    drawRoundedRect(ctx, x + 12, y + 12, cellW - 24, thumbH - 12, 12);
    ctx.clip();
    ctx.fillStyle = '#181a1f';
    ctx.fillRect(x + 12, y + 12, cellW - 24, thumbH - 12);
    if (img && img.naturalWidth > 0) {
      const sw = img.naturalWidth;
      const sh = img.naturalHeight;
      if (proj.frame === 'phone') {
        const cw = sw * 0.42;
        ctx.drawImage(img, (sw - cw) / 2, sh * 0.04, cw, sh * 0.92, x + 64, y + 16, cellW - 128, thumbH - 20);
      } else {
        const scale = Math.max((cellW - 24) / sw, (thumbH - 12) / sh) * 1.12;
        const dw = sw * scale;
        const dh = sh * scale;
        ctx.drawImage(img, x + 12 + (cellW - 24 - dw) / 2, y + 12 + (thumbH - 12 - dh) * 0.35, dw, dh);
      }
    }
    ctx.restore();

    ctx.fillStyle = '#16181c';
    ctx.font = '600 28px "Geist", system-ui, sans-serif';
    ctx.fillText(proj.title, x + 18, y + thumbH + 28, cellW - 36);

    ctx.fillStyle = '#646a76';
    ctx.font = '400 20px "Geist", system-ui, sans-serif';
    ctx.fillText(`0${idx + 1} · ${proj.period}`, x + 18, y + thumbH + 62, cellW - 36);
  });

  return finalizeColorTexture(canvas, anisotropy);
}

/**
 * SISI ATAS · Tentang
 * Denah arsitektural minimalis bernada terang + kutipan & profil (mengikuti panel atas di mockup, tanpa monogram timbul).
 */
export function createAboutPanelTexture(anisotropy: number): THREE.CanvasTexture {
  const size = 1024;
  const [canvas, ctx] = makeCanvas(size, size);

  ctx.fillStyle = '#f8f7f4';
  ctx.fillRect(0, 0, size, size);

  // Diagram rencana spasial lembut (terinspirasi denah arsitektural di sisi atas mockup)
  ctx.strokeStyle = 'rgba(22, 24, 28, 0.08)';
  ctx.lineWidth = 2;
  ctx.strokeRect(56, 56, size - 112, size - 112);

  // Blok arsitektural pastel lembut di separuh atas
  ctx.fillStyle = '#eceee8';
  drawRoundedRect(ctx, 96, 128, size - 192, 340, 22);
  ctx.fill();

  // Jalur & bentuk geometri halus berwarna merah kampus, sage, dan kobalt
  ctx.fillStyle = 'rgba(202, 54, 54, 0.72)';
  drawRoundedRect(ctx, 148, 178, 330, 88, 10);
  ctx.fill();
  drawRoundedRect(ctx, 148, 294, 152, 122, 10);
  ctx.fill();

  ctx.fillStyle = 'rgba(155, 196, 144, 0.76)';
  drawRoundedRect(ctx, 330, 294, 230, 122, 10);
  ctx.fill();

  ctx.fillStyle = 'rgba(41, 72, 255, 0.16)';
  drawRoundedRect(ctx, 590, 178, 286, 238, 14);
  ctx.fill();
  ctx.strokeStyle = '#2948ff';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Label mikro di dalam blok kobalt
  ctx.fillStyle = '#2948ff';
  ctx.font = '600 22px "Geist", system-ui, sans-serif';
  ctx.fillText('05 · TENTANG', 626, 234);
  ctx.fillStyle = '#16181c';
  ctx.font = '600 32px "Geist", system-ui, sans-serif';
  ctx.fillText('Frontend', 626, 298);
  ctx.fillText('& UI Systems', 626, 340);

  // Kutipan dan identitas di separuh bawah
  ctx.fillStyle = '#16181c';
  ctx.font = '600 46px "Geist", system-ui, sans-serif';
  ctx.fillText('“Jangan lelah untuk', 96, 578);
  ctx.fillText('memperbaiki diri.”', 96, 636);

  ctx.strokeStyle = 'rgba(22, 24, 28, 0.14)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(96, 706);
  ctx.lineTo(size - 96, 706);
  ctx.stroke();

  ctx.fillStyle = '#16181c';
  ctx.font = '600 28px "Geist", system-ui, sans-serif';
  ctx.fillText(identity.fullName, 96, 768);

  ctx.fillStyle = '#5a606b';
  ctx.font = '400 24px "Geist", system-ui, sans-serif';
  ctx.fillText('Siswa PPLG · SMK Telkom Purwokerto', 96, 814);
  ctx.fillText('React · Next.js · TypeScript · Figma QA', 96, 862);

  return finalizeColorTexture(canvas, anisotropy);
}

/**
 * SISI BAWAH · Kontak
 * Kolofon galeri bersih di atas keramik matte putih dengan aksen kobalt #2948FF.
 */
export function createContactPanelTexture(anisotropy: number): THREE.CanvasTexture {
  const size = 1024;
  const [canvas, ctx] = makeCanvas(size, size);

  const verifiedLinks = contacts.filter(c => c.value && isValidLink(c.href));
  const email = verifiedLinks.find(c => c.href.startsWith('mailto:'));
  const github = verifiedLinks.find(c => c.href.includes('github.com'));
  const ig = verifiedLinks.find(c => c.href.includes('instagram.com'));

  ctx.fillStyle = '#fafaf8';
  ctx.fillRect(0, 0, size, size);

  // Aksen garis kobalt tipis di atas
  ctx.fillStyle = '#2948ff';
  ctx.fillRect(72, 72, 112, 8);

  ctx.fillStyle = '#2948ff';
  ctx.font = '600 24px "Geist", system-ui, sans-serif';
  ctx.fillText('06 · KONTAK', 72, 134);

  ctx.fillStyle = '#16181c';
  ctx.font = '600 74px "Geist", system-ui, sans-serif';
  ctx.fillText('Mari', 72, 268);
  ctx.fillText('berbincang.', 72, 348);

  ctx.fillStyle = '#5a606b';
  ctx.font = '400 28px "Geist", system-ui, sans-serif';
  ctx.fillText('Terbuka untuk kolaborasi web & lomba.', 72, 434);

  ctx.strokeStyle = 'rgba(22, 24, 28, 0.14)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(72, 512);
  ctx.lineTo(size - 72, 512);
  ctx.stroke();

  let y = 594;
  if (email) {
    ctx.fillStyle = '#6c727f';
    ctx.font = '500 21px "Geist", system-ui, sans-serif';
    ctx.fillText('EMAIL', 72, y - 34);
    ctx.fillStyle = '#16181c';
    ctx.font = '600 32px "Geist", system-ui, sans-serif';
    ctx.fillText(email.value, 72, y + 6);
    y += 120;
  }
  if (github) {
    ctx.fillStyle = '#6c727f';
    ctx.font = '500 21px "Geist", system-ui, sans-serif';
    ctx.fillText('GITHUB', 72, y - 34);
    ctx.fillStyle = '#2948ff';
    ctx.font = '500 30px "Geist", system-ui, sans-serif';
    ctx.fillText(github.value, 72, y + 6);
    y += 116;
  }
  if (ig) {
    ctx.fillStyle = '#6c727f';
    ctx.font = '500 21px "Geist", system-ui, sans-serif';
    ctx.fillText('INSTAGRAM', 72, y - 34);
    ctx.fillStyle = '#16181c';
    ctx.font = '500 28px "Geist", system-ui, sans-serif';
    ctx.fillText(ig.value, 72, y + 6);
  }

  return finalizeColorTexture(canvas, anisotropy);
}

export function getArchiveProjects(): Project[] {
  return archive;
}
