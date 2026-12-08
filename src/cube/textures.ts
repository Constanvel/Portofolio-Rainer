import * as THREE from 'three';
import { archive, contacts, identity, isValidLink, type Project } from '../content';

export interface SurfaceMaps {
  roughnessMap: THREE.CanvasTexture;
  normalMap: THREE.CanvasTexture;
}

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

/** Memastikan normal map dan roughness map terbaca sebagai linear data (bukan sRGB). */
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

/** Mengubah peta tinggi grayscale menjadi tangent-space normal map RGB sejati (linear data). */
function heightToNormalCanvas(heightCanvas: HTMLCanvasElement, strength: number): HTMLCanvasElement {
  const w = heightCanvas.width;
  const h = heightCanvas.height;
  const srcCtx = heightCanvas.getContext('2d')!;
  const src = srcCtx.getImageData(0, 0, w, h).data;

  const [outCanvas, outCtx] = makeCanvas(w, h);
  const outImg = outCtx.createImageData(w, h);
  const dst = outImg.data;

  const sample = (x: number, y: number) => {
    const wx = ((x % w) + w) % w;
    const wy = ((y % h) + h) % h;
    return src[(wy * w + wx) * 4] / 255;
  };

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const l = sample(x - 1, y);
      const r = sample(x + 1, y);
      const t = sample(x, y - 1);
      const b = sample(x, y + 1);

      const dx = (l - r) * strength;
      const dy = (t - b) * strength;
      const dz = 1.0;
      const invLen = 1 / Math.hypot(dx, dy, dz);

      const idx = (y * w + x) * 4;
      dst[idx] = Math.round((dx * invLen * 0.5 + 0.5) * 255);
      dst[idx + 1] = Math.round((dy * invLen * 0.5 + 0.5) * 255);
      dst[idx + 2] = Math.round((dz * invLen * 0.5 + 0.5) * 255);
      dst[idx + 3] = 255;
    }
  }
  outCtx.putImageData(outImg, 0, 0);
  return outCanvas;
}

/**
 * Peta roughness & normal mikro (linear data) untuk aluminium grafit satin anodized.
 * Menghasilkan variasi terang-gelap lembut dan serat mikro halus tanpa tampilan plastik.
 */
export function createSatinAluminumMaps(): SurfaceMaps {
  const size = 512;
  const rand = seededRandom(4217);
  const [roughCanvas, rCtx] = makeCanvas(size, size);
  const [heightCanvas, hCtx] = makeCanvas(size, size);

  // Basis roughness satin sedang (~0.32 -> nilai ~82) dengan variasi lembut
  const baseGrad = rCtx.createLinearGradient(0, 0, size, size);
  baseGrad.addColorStop(0, '#4c4c4c');
  baseGrad.addColorStop(0.5, '#5a5a5a');
  baseGrad.addColorStop(1, '#484848');
  rCtx.fillStyle = baseGrad;
  rCtx.fillRect(0, 0, size, size);

  hCtx.fillStyle = '#808080';
  hCtx.fillRect(0, 0, size, size);

  // Variasi tonal luas sangat halus agar bidang logam gelap terasa hidup di cahaya studio
  for (let i = 0; i < 18; i++) {
    const cx = rand() * size;
    const cy = rand() * size;
    const rad = 60 + rand() * 110;
    const v = rand() > 0.5 ? 105 : 62;
    const g = rCtx.createRadialGradient(cx, cy, 4, cx, cy, rad);
    g.addColorStop(0, `rgba(${v},${v},${v},0.16)`);
    g.addColorStop(1, 'rgba(84,84,84,0)');
    rCtx.fillStyle = g;
    rCtx.fillRect(0, 0, size, size);
  }

  // Serat anodized bead-blasted & hairline brushed super halus
  for (let i = 0; i < 1500; i++) {
    const y = rand() * size;
    const h = 0.5 + rand() * 1.1;
    const vR = Math.round(68 + rand() * 36);
    rCtx.fillStyle = `rgba(${vR},${vR},${vR},0.18)`;
    rCtx.fillRect(0, y, size, h);

    const vH = Math.round(118 + rand() * 20);
    hCtx.fillStyle = `rgba(${vH},${vH},${vH},0.22)`;
    hCtx.fillRect(0, y, size, h);
  }

  for (let i = 0; i < 8000; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const v = Math.round(108 + rand() * 40);
    hCtx.fillStyle = `rgba(${v},${v},${v},0.14)`;
    hCtx.fillRect(x, y, 1.5, 1.5);
  }

  const normalCanvas = heightToNormalCanvas(heightCanvas, 1.35);

  return {
    roughnessMap: finalizeDataTexture(roughCanvas, 2),
    normalMap: finalizeDataTexture(normalCanvas, 2),
  };
}

/** Peta tekstur kulit kamera matte micro-pebble (linear data) untuk sisi Atas (Tentang). */
export function createLeatheretteMaps(): SurfaceMaps {
  const size = 512;
  const rand = seededRandom(9031);
  const [roughCanvas, rCtx] = makeCanvas(size, size);
  const [heightCanvas, hCtx] = makeCanvas(size, size);

  rCtx.fillStyle = '#cfcfcf';
  rCtx.fillRect(0, 0, size, size);
  hCtx.fillStyle = '#707070';
  hCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < 12000; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 0.75 + rand() * 1.65;
    const vH = Math.round(98 + rand() * 94);
    hCtx.fillStyle = `rgba(${vH},${vH},${vH},0.38)`;
    hCtx.beginPath();
    hCtx.arc(x, y, r, 0, Math.PI * 2);
    hCtx.fill();

    const vR = Math.round(188 + rand() * 48);
    rCtx.fillStyle = `rgba(${vR},${vR},${vR},0.22)`;
    rCtx.fillRect(x, y, 2, 2);
  }

  const normalCanvas = heightToNormalCanvas(heightCanvas, 1.9);

  return {
    roughnessMap: finalizeDataTexture(roughCanvas, 2.4),
    normalMap: finalizeDataTexture(normalCanvas, 2.4),
  };
}

/** Peta normal serat kertas matte halus (linear data) untuk tiket HyTrack. */
export function createMattePaperNormalMap(): THREE.CanvasTexture {
  const size = 256;
  const rand = seededRandom(3109);
  const [heightCanvas, hCtx] = makeCanvas(size, size);
  hCtx.fillStyle = '#808080';
  hCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < 5500; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const v = Math.round(112 + rand() * 32);
    hCtx.fillStyle = `rgba(${v},${v},${v},0.35)`;
    hCtx.fillRect(x, y, 1 + rand() * 2.5, 1 + rand() * 1.5);
  }

  const normalCanvas = heightToNormalCanvas(heightCanvas, 0.85);
  return finalizeDataTexture(normalCanvas, 3);
}

/**
 * Bayangan studio lembut berlapis:
 * - Inti bayangan kontak gelap rapat tepat di bawah alas kubus
 * - Penumbra halus melebar menjauh ke kanan-belakang (berlawanan dengan key light kiri-atas)
 * - Sorotan lembut hangat pada permukaan lantai studio di kiri-depan kubus
 */
export function createStudioShadowRigTextures(): {
  contactShadow: THREE.CanvasTexture;
  studioGlow: THREE.CanvasTexture;
} {
  const size = 512;

  // 1. Bayangan kontak + penumbra lembut terarah
  const [sCanvas, sCtx] = makeCanvas(size, size);
  sCtx.clearRect(0, 0, size, size);

  // Penumbra lebar lembut menjauh ke kanan-belakang
  sCtx.save();
  sCtx.translate(size * 0.56, size * 0.53);
  sCtx.rotate(0.28);
  sCtx.scale(1.22, 0.86);
  const penumbra = sCtx.createRadialGradient(0, 0, size * 0.04, 0, 0, size * 0.36);
  penumbra.addColorStop(0, 'rgba(2, 2, 2, 0.72)');
  penumbra.addColorStop(0.32, 'rgba(3, 3, 3, 0.44)');
  penumbra.addColorStop(0.62, 'rgba(5, 4, 4, 0.16)');
  penumbra.addColorStop(0.86, 'rgba(6, 5, 5, 0.04)');
  penumbra.addColorStop(1, 'rgba(0, 0, 0, 0)');
  sCtx.fillStyle = penumbra;
  sCtx.beginPath();
  sCtx.arc(0, 0, size * 0.36, 0, Math.PI * 2);
  sCtx.fill();
  sCtx.restore();

  // Inti bayangan kontak pekat tepat di bawah alas kubus
  sCtx.save();
  sCtx.translate(size * 0.495, size * 0.5);
  sCtx.rotate(0.42);
  sCtx.scale(1.06, 0.82);
  const contact = sCtx.createRadialGradient(0, 0, size * 0.02, 0, 0, size * 0.21);
  contact.addColorStop(0, 'rgba(1, 1, 1, 0.92)');
  contact.addColorStop(0.48, 'rgba(2, 2, 2, 0.68)');
  contact.addColorStop(0.78, 'rgba(3, 3, 3, 0.22)');
  contact.addColorStop(1, 'rgba(0, 0, 0, 0)');
  sCtx.fillStyle = contact;
  sCtx.beginPath();
  sCtx.arc(0, 0, size * 0.21, 0, Math.PI * 2);
  sCtx.fill();
  sCtx.restore();

  // 2. Sorotan lantai hangat lembut dari key light kiri-atas
  const [gCanvas, gCtx] = makeCanvas(size, size);
  gCtx.clearRect(0, 0, size, size);
  const warmGlow = gCtx.createRadialGradient(size * 0.41, size * 0.51, 8, size * 0.44, size * 0.51, size * 0.44);
  warmGlow.addColorStop(0, 'rgba(230, 206, 178, 0.16)');
  warmGlow.addColorStop(0.35, 'rgba(186, 162, 136, 0.068)');
  warmGlow.addColorStop(0.7, 'rgba(130, 114, 96, 0.016)');
  warmGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  gCtx.fillStyle = warmGlow;
  gCtx.fillRect(0, 0, size, size);

  const contactTex = new THREE.CanvasTexture(sCanvas);
  contactTex.encoding = THREE.sRGBEncoding;
  contactTex.needsUpdate = true;

  const glowTex = new THREE.CanvasTexture(gCanvas);
  glowTex.encoding = THREE.sRGBEncoding;
  glowTex.needsUpdate = true;

  return { contactShadow: contactTex, studioGlow: glowTex };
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

function applyRecessedStudioVignette(ctx: CanvasRenderingContext2D, size: number, strength = 0.28) {
  const topShade = ctx.createLinearGradient(0, 0, 0, size * 0.24);
  topShade.addColorStop(0, `rgba(12, 10, 9, ${strength})`);
  topShade.addColorStop(1, 'rgba(12, 10, 9, 0)');
  ctx.fillStyle = topShade;
  ctx.fillRect(0, 0, size, size * 0.24);

  const leftShade = ctx.createLinearGradient(0, 0, size * 0.2, 0);
  leftShade.addColorStop(0, `rgba(12, 10, 9, ${strength * 0.85})`);
  leftShade.addColorStop(1, 'rgba(12, 10, 9, 0)');
  ctx.fillStyle = leftShade;
  ctx.fillRect(0, 0, size * 0.2, size);

  const bottomShade = ctx.createLinearGradient(0, size * 0.82, 0, size);
  bottomShade.addColorStop(0, 'rgba(10, 8, 7, 0)');
  bottomShade.addColorStop(1, `rgba(10, 8, 7, ${strength * 0.95})`);
  ctx.fillStyle = bottomShade;
  ctx.fillRect(0, size * 0.82, size, size * 0.18);
}

/**
 * SISI DEPAN · School Tour (SMK Telkom Purwokerto)
 * Mempertahankan warna asli aset kampus dan menonjolkan detail atap merah, fasad terang, serta bus merah
 * dalam diorama berlapis di dalam bingkai cekung.
 */
export function createSchoolTourLayers(
  img: HTMLImageElement | null,
  anisotropy: number
): { backdrop: THREE.CanvasTexture; relief: THREE.CanvasTexture } {
  const size = 1024;

  // 1. Lapisan belakang: dinding kertas museum krem hangat + pita motif Stematel + siluet bukit
  const [bgCanvas, bg] = makeCanvas(size, size);
  const bgGrad = bg.createLinearGradient(0, 0, 0, size);
  bgGrad.addColorStop(0, '#c8bfb0');
  bgGrad.addColorStop(0.42, '#dbd3c5');
  bgGrad.addColorStop(0.74, '#b5ada1');
  bgGrad.addColorStop(1, '#79726a');
  bg.fillStyle = bgGrad;
  bg.fillRect(0, 0, size, size);

  if (img && img.naturalWidth > 0) {
    const sw = img.naturalWidth;
    const sh = img.naturalHeight;
    bg.save();
    bg.globalAlpha = 0.82;
    bg.drawImage(img, sw * 0.055, sh * 0.326, sw * 0.22, sh * 0.068, 0, size * 0.06, size * 0.42, size * 0.21);
    bg.drawImage(img, sw * 0.72, sh * 0.326, sw * 0.22, sh * 0.068, size * 0.58, size * 0.06, size * 0.42, size * 0.21);
    bg.restore();
  }

  bg.fillStyle = '#928f8b';
  bg.beginPath();
  bg.moveTo(size * 0.22, size * 0.56);
  bg.lineTo(size * 0.72, size * 0.22);
  bg.lineTo(size * 1.04, size * 0.35);
  bg.lineTo(size * 1.04, size * 0.86);
  bg.lineTo(size * 0.16, size * 0.86);
  bg.closePath();
  bg.fill();

  bg.strokeStyle = 'rgba(38, 34, 30, 0.22)';
  bg.lineWidth = 3;
  bg.stroke();

  const floorGrad = bg.createLinearGradient(0, size * 0.72, 0, size);
  floorGrad.addColorStop(0, '#a69e94');
  floorGrad.addColorStop(0.58, '#878077');
  floorGrad.addColorStop(1, '#58524c');
  bg.fillStyle = floorGrad;
  bg.fillRect(0, size * 0.72, size, size * 0.28);

  applyRecessedStudioVignette(bg, size, 0.38);

  // 2. Lapisan tengah-depan: gugus kampus asli SMK Telkom dengan rasio tajam & warna akurat
  const [relCanvas, rel] = makeCanvas(size, size);
  rel.clearRect(0, 0, size, size);

  if (img && img.naturalWidth > 0) {
    const sw = img.naturalWidth;
    const sh = img.naturalHeight;
    const cropX = sw * 0.055;
    const cropY = sh * 0.384;
    const cropW = sw * 0.695;
    const cropH = sh * 0.395;

    const [tmp, tCtx] = makeCanvas(size, Math.round(size * 0.7));
    tCtx.drawImage(img, cropX, cropY, cropW, cropH, 0, 0, tmp.width, tmp.height);

    const imgData = tCtx.getImageData(0, 0, tmp.width, tmp.height);
    const d = imgData.data;
    const cutY = Math.round(tmp.height * 0.36);
    for (let y = 0; y < cutY; y++) {
      for (let x = 0; x < tmp.width; x++) {
        const idx = (y * tmp.width + x) * 4;
        const r = d[idx];
        const g = d[idx + 1];
        const b = d[idx + 2];
        const sat = Math.max(r, g, b) - Math.min(r, g, b);
        if (r > 236 && g > 236 && b > 236 && sat < 16) {
          d[idx + 3] = 0;
        } else if (r > 224 && g > 224 && b > 224 && sat < 20 && y < cutY * 0.7) {
          d[idx + 3] = Math.round(((238 - r) / 14) * 255);
        }
      }
    }
    const fadeStartY = Math.round(tmp.height * 0.89);
    for (let y = 0; y < tmp.height; y++) {
      const bottomFade = y > fadeStartY ? Math.max(0, 1 - (y - fadeStartY) / (tmp.height - fadeStartY)) : 1;
      for (let x = 0; x < tmp.width; x++) {
        const i = (y * tmp.width + x) * 4;
        if (d[i + 3] === 0) continue;
        const r = d[i];
        const g = d[i + 1];
        const b = d[i + 2];
        // Jaga keakuratan warna atap merah dan cegah putih fasad terbakar di bawah key light
        if (r > g + 35 && r > b + 35) {
          d[i] = Math.min(255, Math.round(r * 1.0));
          d[i + 1] = Math.round(g * 0.84);
          d[i + 2] = Math.round(b * 0.8);
        } else {
          d[i] = Math.round(r * 0.86);
          d[i + 1] = Math.round(g * 0.83);
          d[i + 2] = Math.round(b * 0.79);
        }
        d[i + 3] = Math.round(d[i + 3] * bottomFade);
      }
    }
    tCtx.putImageData(imgData, 0, 0);

    rel.save();
    rel.shadowColor = 'rgba(12, 9, 7, 0.48)';
    rel.shadowBlur = 22;
    rel.shadowOffsetX = 9;
    rel.shadowOffsetY = 14;
    rel.drawImage(tmp, 0, size * 0.25, size, size * 0.7);
    rel.restore();

    rel.drawImage(tmp, 0, size * 0.25, size, size * 0.7);
  } else {
    rel.fillStyle = '#9e1f22';
    rel.fillRect(size * 0.12, size * 0.46, size * 0.76, size * 0.16);
    rel.fillStyle = '#dfd8cc';
    rel.fillRect(size * 0.15, size * 0.62, size * 0.7, size * 0.18);
  }

  return {
    backdrop: finalizeColorTexture(bgCanvas, anisotropy),
    relief: finalizeColorTexture(relCanvas, anisotropy),
  };
}

/**
 * SISI KANAN · HyTrack
 * Kertas tiket matte B-014 (contoh anonim) beraksen sage & krem hangat dengan kontras terjaga
 * agar bagian terang tidak terbakar dan pemisahan waktu berangkat vs batas check-in terbaca tajam.
 */
export function createHyTrackTicketTexture(img: HTMLImageElement | null, anisotropy: number): THREE.CanvasTexture {
  const size = 1024;
  const [canvas, ctx] = makeCanvas(size, size);
  const rand = seededRandom(5502);

  // Kertas tiket krem hangat bernada sedang agar tidak kehilangan kontras di bawah cahaya studio
  ctx.fillStyle = '#dfd5c2';
  ctx.fillRect(0, 0, size, size);

  // Serat kertas matte halus
  for (let i = 0; i < 5200; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const alpha = 0.024 + rand() * 0.036;
    ctx.fillStyle = rand() > 0.5 ? `rgba(98,84,64,${alpha})` : `rgba(255,250,240,${alpha})`;
    ctx.fillRect(x, y, 2 + rand() * 3, 1.5);
  }

  // Pita hijau sage matte di atas dan bawah
  const bandH = Math.round(size * 0.125);
  ctx.fillStyle = '#879d80';
  ctx.fillRect(0, 0, size, bandH);
  ctx.fillRect(0, size - bandH, size, bandH);

  ctx.fillStyle = 'rgba(28, 48, 38, 0.26)';
  ctx.fillRect(0, bandH, size, 3);
  ctx.fillRect(0, size - bandH - 3, size, 3);

  // Header tiket: simbol HyTrack + wordmark + tag contoh anonim
  const headerY = bandH + 62;
  ctx.save();
  ctx.translate(92, headerY);
  ctx.fillStyle = '#4e6b59';
  drawRoundedRect(ctx, -11, -34, 22, 68, 11);
  ctx.fill();
  drawRoundedRect(ctx, -34, -11, 68, 22, 11);
  ctx.fill();
  ctx.fillStyle = '#dfd5c2';
  ctx.beginPath();
  ctx.arc(0, 0, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.fillStyle = '#1f362d';
  ctx.font = '600 66px "Inter", system-ui, sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillText('HyTrack', 148, headerY + 3);

  drawRoundedRect(ctx, 686, headerY - 24, 266, 48, 24);
  ctx.fillStyle = 'rgba(72, 102, 84, 0.15)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(34, 62, 48, 0.34)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#264236';
  ctx.font = '600 22px "Inter", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('CONTOH ANONIM', 819, headerY + 1);
  ctx.textAlign = 'left';

  ctx.strokeStyle = 'rgba(38, 56, 46, 0.28)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(64, headerY + 62);
  ctx.lineTo(size - 64, headerY + 62);
  ctx.stroke();

  ctx.fillStyle = '#4f5e54';
  ctx.font = '600 24px "Inter", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('NOMOR ANTREAN RAWAT JALAN', size / 2, headerY + 108);

  // Nomor antrean B-014 tajam dan gelap kontras tinggi
  ctx.fillStyle = '#193129';
  ctx.font = '700 214px "Inter", system-ui, sans-serif';
  ctx.fillText('B-014', size / 2, headerY + 236);

  // Garis perforasi tiket
  ctx.save();
  ctx.setLineDash([14, 12]);
  ctx.strokeStyle = 'rgba(38, 56, 46, 0.36)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(64, headerY + 344);
  ctx.lineTo(size - 64, headerY + 344);
  ctx.stroke();
  ctx.restore();

  // Kartu keputusan desain: memisahkan waktu berangkat vs batas check-in (crop aset asli HyTrack)
  const cardX = 64;
  const cardY = headerY + 366;
  const cardW = size - 128;
  const cardH = 226;

  ctx.save();
  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 22);
  ctx.clip();

  if (img && img.naturalWidth > 0) {
    const sw = img.naturalWidth;
    const sh = img.naturalHeight;
    ctx.filter = 'contrast(1.2) saturate(1.12) brightness(0.95)';
    ctx.drawImage(img, sw * 0.258, sh * 0.692, sw * 0.484, sh * 0.145, cardX, cardY, cardW, 152);
    ctx.filter = 'none';

    ctx.fillStyle = '#ead2a1';
    ctx.fillRect(cardX, cardY + 152, cardW, cardH - 152);
    ctx.strokeStyle = 'rgba(130, 92, 32, 0.42)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cardX, cardY + 152);
    ctx.lineTo(cardX + cardW, cardY + 152);
    ctx.stroke();

    ctx.fillStyle = '#472c05';
    ctx.font = '700 28px "Inter", system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('Berangkat 12.20   ·   Batas check-in 12.45', cardX + 34, cardY + 190);
  } else {
    ctx.fillStyle = '#ebd4a6';
    ctx.fillRect(cardX, cardY, cardW, cardH);
    ctx.fillStyle = '#4a2e06';
    ctx.textAlign = 'left';
    ctx.font = '700 40px "Inter", system-ui, sans-serif';
    ctx.fillText('Berangkat sebelum 12.20', cardX + 34, cardY + 72);
    ctx.font = '500 26px "Inter", system-ui, sans-serif';
    ctx.fillText('Check-in paling lambat 12.45 · 15 mnt sebelum praktik', cardX + 34, cardY + 130);
    ctx.font = '600 24px "Inter", system-ui, sans-serif';
    ctx.fillText('Status: Belum check-in · batas 12.45', cardX + 34, cardY + 186);
  }
  ctx.restore();

  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 22);
  ctx.strokeStyle = 'rgba(124, 88, 30, 0.55)';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = 'rgba(22, 38, 30, 0.8)';
  ctx.font = '600 22px "Inter", system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('POLIKLINIK', 68, size - bandH * 0.46);
  ctx.textAlign = 'right';
  ctx.fillText('RAWAT JALAN', size - 68, size - bandH * 0.46);
  ctx.textAlign = 'left';

  applyRecessedStudioVignette(ctx, size, 0.16);
  return finalizeColorTexture(canvas, anisotropy);
}

/**
 * SISI KIRI · SAGARA Rumah Sunat Modern
 * Crop desain layanan dari aset asli /works/sagara.webp dengan warna akurat dan rasio rapi.
 */
export function createSagaraFaceTexture(
  img: HTMLImageElement | null,
  anisotropy: number
): { main: THREE.CanvasTexture; badge: THREE.CanvasTexture } {
  const size = 1024;
  const [canvas, ctx] = makeCanvas(size, size);

  const bg = ctx.createLinearGradient(0, 0, size, size);
  bg.addColorStop(0, '#142131');
  bg.addColorStop(1, '#0d1622');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, size, size);

  if (img && img.naturalWidth > 0) {
    const sw = img.naturalWidth;
    const sh = img.naturalHeight;

    ctx.save();
    drawRoundedRect(ctx, 52, 54, size - 104, 628, 32);
    ctx.clip();
    ctx.filter = 'brightness(0.94) contrast(1.04)';
    ctx.drawImage(img, sw * 0.104, sh * 0.232, sw * 0.396, sh * 0.468, 52, 54, size - 104, 628);
    ctx.filter = 'none';
    ctx.restore();

    drawRoundedRect(ctx, 52, 54, size - 104, 628, 32);
    ctx.strokeStyle = 'rgba(182, 214, 245, 0.25)';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.save();
    drawRoundedRect(ctx, 52, 712, size - 104, 258, 24);
    ctx.clip();
    ctx.fillStyle = '#eaeff5';
    ctx.fillRect(52, 712, size - 104, 258);
    ctx.filter = 'brightness(0.94) contrast(1.04)';
    ctx.drawImage(img, sw * 0.1, sh * 0.835, sw * 0.615, sh * 0.165, 52, 712, size - 104, 258);
    ctx.filter = 'none';
    ctx.restore();

    drawRoundedRect(ctx, 52, 712, size - 104, 258, 24);
    ctx.strokeStyle = 'rgba(182, 214, 245, 0.22)';
    ctx.lineWidth = 3;
    ctx.stroke();
  } else {
    ctx.fillStyle = '#2d7bb0';
    drawRoundedRect(ctx, 52, 54, size - 104, 628, 32);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '600 56px "Newsreader", Georgia, serif';
    ctx.fillText('SAGARA', 110, 180);
  }

  applyRecessedStudioVignette(ctx, size, 0.18);

  const [bCanvas, bCtx] = makeCanvas(512, 256);
  bCtx.fillStyle = '#eceff4';
  drawRoundedRect(bCtx, 0, 0, 512, 256, 36);
  bCtx.fill();

  if (img && img.naturalWidth > 0) {
    const sw = img.naturalWidth;
    const sh = img.naturalHeight;
    bCtx.save();
    drawRoundedRect(bCtx, 0, 0, 512, 256, 36);
    bCtx.clip();
    bCtx.filter = 'brightness(0.95)';
    bCtx.drawImage(img, sw * 0.788, sh * 0.776, sw * 0.194, sh * 0.126, 0, 0, 512, 256);
    bCtx.filter = 'none';
    bCtx.restore();
  } else {
    bCtx.fillStyle = '#113065';
    bCtx.font = '600 36px "Inter", system-ui, sans-serif';
    bCtx.fillText('Konsultasi SAGARA', 44, 138);
  }

  bCtx.strokeStyle = 'rgba(19, 48, 101, 0.35)';
  bCtx.lineWidth = 8;
  drawRoundedRect(bCtx, 4, 4, 504, 248, 34);
  bCtx.stroke();

  return {
    main: finalizeColorTexture(canvas, anisotropy),
    badge: finalizeColorTexture(bCanvas, anisotropy),
  };
}

/**
 * SISI BELAKANG · Arsip
 * Lembar katalog fisik dari aset asli proyek eksplorasi (src/content.ts).
 */
export function createArchiveSheetTexture(
  project: Project,
  index: number,
  img: HTMLImageElement | null,
  anisotropy: number
): THREE.CanvasTexture {
  const w = 512;
  const h = 620;
  const [canvas, ctx] = makeCanvas(w, h);

  ctx.fillStyle = '#ded6c7';
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = '#25211e';
  ctx.font = '600 22px "Inter", system-ui, sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillText(`0${index + 1}`, 30, 40);

  ctx.fillStyle = '#655e55';
  ctx.font = '500 18px "Inter", system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(project.period.toUpperCase(), w - 30, 40);
  ctx.textAlign = 'left';

  const frameX = 28;
  const frameY = 68;
  const frameW = w - 56;
  const frameH = 382;

  ctx.save();
  drawRoundedRect(ctx, frameX, frameY, frameW, frameH, 14);
  ctx.clip();
  ctx.fillStyle = '#1b1918';
  ctx.fillRect(frameX, frameY, frameW, frameH);

  if (img && img.naturalWidth > 0) {
    const sw = img.naturalWidth;
    const sh = img.naturalHeight;
    if (project.frame === 'phone') {
      const cw = sw * 0.4;
      const ch = sh * 0.92;
      ctx.drawImage(img, (sw - cw) / 2, sh * 0.04, cw, ch, frameX + 44, frameY + 12, frameW - 88, frameH - 24);
    } else {
      const scale = Math.max(frameW / sw, frameH / sh) * 1.14;
      const dw = sw * scale;
      const dh = sh * scale;
      const dx = frameX + (frameW - dw) / 2;
      const dy = frameY + (frameH - dh) * 0.35;
      ctx.drawImage(img, dx, dy, dw, dh);
    }
  }
  ctx.restore();

  drawRoundedRect(ctx, frameX, frameY, frameW, frameH, 14);
  ctx.strokeStyle = 'rgba(37, 33, 30, 0.24)';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = '#1a1715';
  ctx.font = '500 36px "Newsreader", Georgia, serif';
  ctx.fillText(project.title, 30, 496, w - 60);

  const tagLine = project.tags?.join(' · ') || project.team;
  ctx.fillStyle = '#5a534b';
  ctx.font = '500 21px "Inter", system-ui, sans-serif';
  ctx.fillText(tagLine, 30, 542, w - 60);

  ctx.strokeStyle = 'rgba(37, 33, 30, 0.18)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(30, 574);
  ctx.lineTo(w - 30, 574);
  ctx.stroke();

  ctx.fillStyle = '#70685f';
  ctx.font = '600 16px "Inter", system-ui, sans-serif';
  ctx.fillText('ARSIP KARYA RAINER', 30, 598);

  return finalizeColorTexture(canvas, anisotropy);
}

/**
 * SISI BAWAH · Kontak
 * Pelat nama logam terukir sederhana dengan normal map linear data untuk ukiran mikro.
 */
export function createContactNameplateTextures(anisotropy: number): {
  map: THREE.CanvasTexture;
  normalMap: THREE.CanvasTexture;
} {
  const size = 1024;
  const [canvas, ctx] = makeCanvas(size, size);
  const [heightCanvas, hCtx] = makeCanvas(size, size);
  const rand = seededRandom(7741);

  const verifiedLinks = contacts.filter(c => c.value && isValidLink(c.href));
  const email = verifiedLinks.find(c => c.href.startsWith('mailto:'));
  const github = verifiedLinks.find(c => c.href.includes('github.com'));
  const ig = verifiedLinks.find(c => c.href.includes('instagram.com'));

  const grad = ctx.createLinearGradient(0, 0, size, size);
  grad.addColorStop(0, '#272523');
  grad.addColorStop(0.5, '#1e1c1b');
  grad.addColorStop(1, '#161514');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  hCtx.fillStyle = '#808080';
  hCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < 900; i++) {
    const y = rand() * size;
    ctx.fillStyle = rand() > 0.5 ? 'rgba(255,248,236,0.025)' : 'rgba(0,0,0,0.04)';
    ctx.fillRect(0, y, size, 1.5);
  }

  const drawEngraved = (target: CanvasRenderingContext2D, color: string, muted: string, lineColor: string) => {
    target.strokeStyle = lineColor;
    target.lineWidth = 3;
    drawRoundedRect(target, 74, 140, size - 148, size - 280, 26);
    target.stroke();

    target.fillStyle = muted;
    target.font = '600 22px "Inter", system-ui, sans-serif';
    target.textAlign = 'center';
    target.textBaseline = 'middle';
    target.fillText('ARSIP ENAM SISI  ·  KONTAK', size / 2, 232);

    target.fillStyle = color;
    target.font = '500 66px "Newsreader", Georgia, serif';
    target.fillText('Constantine Rainer', size / 2, 344);
    target.fillText('Simanjuntak', size / 2, 420);

    target.fillStyle = muted;
    target.font = 'italic 400 28px "Inter", system-ui, sans-serif';
    target.fillText('Frontend developer · Purwokerto', size / 2, 492);

    target.strokeStyle = lineColor;
    target.lineWidth = 2;
    target.beginPath();
    target.moveTo(220, 558);
    target.lineTo(size - 220, 558);
    target.stroke();

    target.fillStyle = color;
    target.font = '500 28px "Inter", system-ui, sans-serif';
    if (email) {
      target.fillText(email.value, size / 2, 628);
    }
    const socials = [github?.value, ig?.value].filter(Boolean).join('   ·   ');
    if (socials) {
      target.fillStyle = muted;
      target.font = '500 24px "Inter", system-ui, sans-serif';
      target.fillText(socials, size / 2, 690);
    }

    target.fillStyle = muted;
    target.font = '600 18px "Inter", system-ui, sans-serif';
    target.fillText('EDISI 2026  ·  NO. 06/06', size / 2, 804);
  };

  drawEngraved(ctx, '#e6ded0', '#a69d90', 'rgba(230, 222, 208, 0.24)');
  drawEngraved(hCtx, '#424242', '#585858', '#505050');

  const normalCanvas = heightToNormalCanvas(heightCanvas, 1.5);

  return {
    map: finalizeColorTexture(canvas, anisotropy),
    normalMap: finalizeDataTexture(normalCanvas, 1),
  };
}

export function getArchiveProjects(): Project[] {
  return archive;
}

export function getIdentity() {
  return identity;
}
