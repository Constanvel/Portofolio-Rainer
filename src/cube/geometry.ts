import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

function createRoundedRectPath(halfW: number, halfH: number, radius: number, clockwise = false): THREE.Path {
  const path = new THREE.Path();
  const r = Math.min(radius, halfW, halfH);
  if (!clockwise) {
    path.moveTo(-halfW + r, -halfH);
    path.lineTo(halfW - r, -halfH);
    path.quadraticCurveTo(halfW, -halfH, halfW, -halfH + r);
    path.lineTo(halfW, halfH - r);
    path.quadraticCurveTo(halfW, halfH, halfW - r, halfH);
    path.lineTo(-halfW + r, halfH);
    path.quadraticCurveTo(-halfW, halfH, -halfW, halfH - r);
    path.lineTo(-halfW, -halfH + r);
    path.quadraticCurveTo(-halfW, -halfH, -halfW + r, -halfH);
  } else {
    path.moveTo(-halfW + r, -halfH);
    path.quadraticCurveTo(-halfW, -halfH, -halfW, -halfH + r);
    path.lineTo(-halfW, halfH - r);
    path.quadraticCurveTo(-halfW, halfH, -halfW + r, halfH);
    path.lineTo(halfW - r, halfH);
    path.quadraticCurveTo(halfW, halfH, halfW, halfH - r);
    path.lineTo(halfW, -halfH + r);
    path.quadraticCurveTo(halfW, -halfH, halfW - r, -halfH);
    path.lineTo(-halfW + r, -halfH);
  }
  return path;
}

/** Menghasilkan kontur titik 2D beraturan sepanjang persegi bersudut melengkung (CCW). */
function sampleRoundedSquareLoop(half: number, radius: number, cornerSteps = 10): { x: number; y: number; nx: number; ny: number }[] {
  const pts: { x: number; y: number; nx: number; ny: number }[] = [];
  const inner = half - radius;
  const corners: { cx: number; cy: number; start: number }[] = [
    { cx: inner, cy: -inner, start: -Math.PI / 2 },
    { cx: inner, cy: inner, start: 0 },
    { cx: -inner, cy: inner, start: Math.PI / 2 },
    { cx: -inner, cy: -inner, start: Math.PI },
  ];

  for (const c of corners) {
    for (let i = 0; i <= cornerSteps; i++) {
      const a = c.start + (i / cornerSteps) * (Math.PI / 2);
      const nx = Math.cos(a);
      const ny = Math.sin(a);
      pts.push({
        x: c.cx + nx * radius,
        y: c.cy + ny * radius,
        nx,
        ny,
      });
    }
  }
  return pts;
}

export const CHASSIS_SIZE = 2.0;
export const OUTER_BEVEL_RADIUS = 0.072;
export const FLAT_HALF = CHASSIS_SIZE / 2 - OUTER_BEVEL_RADIUS; // 0.928

/**
 * Cangkang luar kubus ber-bevel halus berkelanjutan (7 segmen per lengkungan tepi & sudut bola).
 * 12 segitiga datar tengah pada 6 sisi dihapus agar tiap sisi memiliki rongga kamera nyata,
 * sementara seluruh 12 tepi dan 8 sudut berbagi normal analitis mulus tanpa patahan.
 */
export function createHollowRoundedChassisGeometry(): THREE.BufferGeometry {
  const base = new RoundedBoxGeometry(CHASSIS_SIZE, CHASSIS_SIZE, CHASSIS_SIZE, 7, OUTER_BEVEL_RADIUS);
  const posAttr = base.attributes.position;
  const normAttr = base.attributes.normal;
  const uvAttr = base.attributes.uv;

  const keptPos: number[] = [];
  const keptNorm: number[] = [];
  const keptUv: number[] = [];

  for (let i = 0; i < posAttr.count; i += 3) {
    let allFlat = true;
    for (let k = 0; k < 3; k++) {
      const idx = i + k;
      const nx = Math.abs(normAttr.getX(idx));
      const ny = Math.abs(normAttr.getY(idx));
      const nz = Math.abs(normAttr.getZ(idx));
      if (Math.max(nx, ny, nz) < 0.9995) {
        allFlat = false;
        break;
      }
    }
    if (allFlat) continue;

    for (let k = 0; k < 3; k++) {
      const idx = i + k;
      keptPos.push(posAttr.getX(idx), posAttr.getY(idx), posAttr.getZ(idx));
      keptNorm.push(normAttr.getX(idx), normAttr.getY(idx), normAttr.getZ(idx));
      keptUv.push(uvAttr.getX(idx), uvAttr.getY(idx));
    }
  }

  base.dispose();

  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.Float32BufferAttribute(keptPos, 3));
  out.setAttribute('normal', new THREE.Float32BufferAttribute(keptNorm, 3));
  out.setAttribute('uv', new THREE.Float32BufferAttribute(keptUv, 2));
  return out;
}

/**
 * Pelat datar bodi luar setiap sisi yang menyambung rapat pada ±0.928 dengan normal datar murni (0,0,1),
 * memiliki 4 lubang counterbore sekrup tertanam di sudut serta bukaan sambungan tipis di tengah.
 */
export function createOuterFacePlateGeometry(): THREE.ExtrudeGeometry {
  const outerHalf = FLAT_HALF + 0.0012; // overlap mikro agar tidak ada celah sub-pixel dengan bevel luar
  const innerHalf = 0.816;
  const shape = new THREE.Shape();
  shape.moveTo(-outerHalf, -outerHalf);
  shape.lineTo(outerHalf, -outerHalf);
  shape.lineTo(outerHalf, outerHalf);
  shape.lineTo(-outerHalf, outerHalf);
  shape.closePath();

  // Bukaan utama untuk sambungan tipis & bingkai dalam
  shape.holes.push(createRoundedRectPath(innerHalf, innerHalf, 0.086, true));

  // 4 lubang counterbore mesin untuk sekrup hex tertanam
  const screwOffset = 0.864;
  const screwRadius = 0.043;
  const corners: [number, number][] = [
    [-screwOffset, screwOffset],
    [screwOffset, screwOffset],
    [-screwOffset, -screwOffset],
    [screwOffset, -screwOffset],
  ];
  for (const [cx, cy] of corners) {
    const hole = new THREE.Path();
    hole.absarc(cx, cy, screwRadius, 0, Math.PI * 2, true);
    shape.holes.push(hole);
  }

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth: 0.024,
    bevelEnabled: false,
    curveSegments: 24,
  });
  // Permukaan depan berada tepat di z = 0 (rata dengan sisi kubus), menjorok masuk ke z = -0.024
  geom.translate(0, 0, -0.024);

  // Normalisasi UV [0..1] agar peta normal & roughness satin menyatu mulus
  const pos = geom.attributes.position;
  const uv = geom.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    uv.setXY(i, (pos.getX(i) + 1) * 0.5, (pos.getY(i) + 1) * 0.5);
  }
  uv.needsUpdate = true;
  geom.computeVertexNormals();
  return geom;
}

/**
 * Celah sambungan tipis gelap di antara bodi aluminium luar dan bibir bingkai dalam (gaya bodi kamera).
 */
export function createSeamGrooveGeometry(): THREE.BufferGeometry {
  const outer = createRoundedRectPath(0.822, 0.822, 0.088, false);
  const shape = new THREE.Shape();
  shape.curves.push(...outer.curves);
  shape.holes.push(createRoundedRectPath(0.802, 0.802, 0.078, true));

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth: 0.028,
    bevelEnabled: false,
    curveSegments: 20,
  });
  geom.translate(0, 0, -0.036);
  geom.computeVertexNormals();
  return geom;
}

/**
 * Bibir bevel logam poles multi-segmen (profil lengkung halus 8 langkah) di tepi bingkai dalam.
 * Menghasilkan garis highlight tipis dan mengalir di sekeliling bukaan karya tanpa bidang patah.
 */
export function createPolishedInnerLipGeometry(): THREE.BufferGeometry {
  // Profil cross-section (rOffset dari aperture 0.772, z dari permukaan sisi z = 0)
  const profile: { inset: number; z: number }[] = [
    { inset: 0.036, z: -0.018 }, // masuk dari celah sambungan
    { inset: 0.033, z: -0.004 }, // dinding luar bibir
    { inset: 0.029, z: 0.002 },  // puncak lengkung luar
    { inset: 0.021, z: 0.0035 }, // puncak bibir logam
    { inset: 0.012, z: -0.001 }, // transisi bevel dalam 1
    { inset: 0.005, z: -0.012 }, // transisi bevel dalam 2
    { inset: 0.001, z: -0.028 }, // transisi bevel dalam 3
    { inset: 0.0, z: -0.052 },   // masuk mulus ke dinding rongga dalam
  ];

  const baseHalf = 0.772;
  const baseRadius = 0.064;
  const ringPts = profile.map(p => sampleRoundedSquareLoop(baseHalf + p.inset, baseRadius + p.inset * 0.45, 10));
  const ringLen = ringPts[0].length;
  const profLen = profile.length;

  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let p = 0; p < profLen; p++) {
    const z = profile[p].z;
    const v = p / (profLen - 1);
    for (let i = 0; i < ringLen; i++) {
      const pt = ringPts[p][i];
      positions.push(pt.x, pt.y, z);
      uvs.push(i / ringLen, v);
    }
  }

  for (let p = 0; p < profLen - 1; p++) {
    for (let i = 0; i < ringLen; i++) {
      const nextI = (i + 1) % ringLen;
      const a = p * ringLen + i;
      const b = p * ringLen + nextI;
      const c = (p + 1) * ringLen + i;
      const d = (p + 1) * ringLen + nextI;
      indices.push(a, c, b);
      indices.push(b, c, d);
    }
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  return geom;
}

/**
 * Dinding bingkai dalam cekung yang menampung panel karya di bawah bibir logam poles.
 */
export function createInnerBayWallGeometry(): THREE.BufferGeometry {
  const outer = createRoundedRectPath(0.818, 0.818, 0.084, false);
  const shape = new THREE.Shape();
  shape.curves.push(...outer.curves);
  shape.holes.push(createRoundedRectPath(0.771, 0.771, 0.063, true));

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth: 0.195,
    bevelEnabled: false,
    curveSegments: 22,
  });
  geom.translate(0, 0, -0.238);
  geom.computeVertexNormals();
  return geom;
}

/**
 * Geometri tiket berlekuk setengah lingkaran (atas & bawah) untuk sisi HyTrack.
 */
export function createNotchedTicketGeometry(w = 1.38, h = 1.44, depth = 0.036): THREE.ExtrudeGeometry {
  const hw = w / 2;
  const hh = h / 2;
  const r = 0.056;
  const notchR = 0.118;

  const shape = new THREE.Shape();
  shape.moveTo(-hw + r, -hh);
  shape.lineTo(-notchR, -hh);
  shape.absarc(0, -hh, notchR, Math.PI, 0, true);
  shape.lineTo(hw - r, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + r);
  shape.lineTo(hw, hh - r);
  shape.quadraticCurveTo(hw, hh, hw - r, hh);
  shape.lineTo(notchR, hh);
  shape.absarc(0, hh, notchR, 0, Math.PI, true);
  shape.lineTo(-hw + r, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - r);
  shape.lineTo(-hw, -hh + r);
  shape.quadraticCurveTo(-hw, -hh, -hw + r, -hh);

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.007,
    bevelSegments: 3,
    curveSegments: 24,
  });

  geom.computeBoundingBox();
  const bb = geom.boundingBox!;
  const sizeX = bb.max.x - bb.min.x;
  const sizeY = bb.max.y - bb.min.y;
  const pos = geom.attributes.position;
  const uv = geom.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    const u = (pos.getX(i) - bb.min.x) / sizeX;
    const v = (pos.getY(i) - bb.min.y) / sizeY;
    uv.setXY(i, u, v);
  }
  uv.needsUpdate = true;
  geom.computeVertexNormals();
  return geom;
}

/**
 * Monogram huruf "R" serif klasik sedikit timbul dengan bevel logam halus untuk sisi Atas (Tentang).
 */
export function createEmbossedRGeometry(): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();

  s.moveTo(-0.42, -0.46);
  s.lineTo(-0.04, -0.46);
  s.lineTo(-0.04, -0.39);
  s.bezierCurveTo(-0.11, -0.385, -0.14, -0.35, -0.14, -0.27);
  s.lineTo(-0.14, -0.04);
  s.lineTo(-0.02, -0.04);

  s.bezierCurveTo(0.06, -0.04, 0.12, -0.1, 0.2, -0.26);
  s.bezierCurveTo(0.25, -0.37, 0.3, -0.46, 0.44, -0.46);
  s.lineTo(0.5, -0.46);
  s.lineTo(0.5, -0.395);
  s.bezierCurveTo(0.42, -0.39, 0.38, -0.33, 0.31, -0.19);
  s.bezierCurveTo(0.24, -0.06, 0.18, 0.0, 0.11, 0.03);

  s.bezierCurveTo(0.27, 0.07, 0.36, 0.16, 0.36, 0.28);
  s.bezierCurveTo(0.36, 0.41, 0.24, 0.48, 0.03, 0.48);
  s.lineTo(-0.42, 0.48);
  s.lineTo(-0.42, 0.41);
  s.bezierCurveTo(-0.34, 0.405, -0.31, 0.37, -0.31, 0.29);
  s.lineTo(-0.31, -0.27);
  s.bezierCurveTo(-0.31, -0.35, -0.34, -0.385, -0.42, -0.39);
  s.closePath();

  const hole = new THREE.Path();
  hole.moveTo(-0.14, 0.04);
  hole.lineTo(-0.14, 0.39);
  hole.lineTo(0.0, 0.39);
  hole.bezierCurveTo(0.12, 0.39, 0.18, 0.34, 0.18, 0.22);
  hole.bezierCurveTo(0.18, 0.1, 0.11, 0.04, -0.02, 0.04);
  hole.closePath();
  s.holes.push(hole);

  const geom = new THREE.ExtrudeGeometry(s, {
    depth: 0.028,
    bevelEnabled: true,
    bevelThickness: 0.011,
    bevelSize: 0.01,
    bevelSegments: 5,
    curveSegments: 28,
  });
  geom.center();
  geom.computeVertexNormals();
  return geom;
}

/**
 * Sekrup hex tertanam di dalam lubang counterbore mesin pada keempat sudut bingkai.
 * Duduk rata/sedikit masuk di bawah permukaan bodi luar dengan cincin countersink tipis.
 */
export function createRecessedScrewMeshes(
  countersinkMat: THREE.Material,
  boltMat: THREE.Material,
  socketMat: THREE.Material
): THREE.Group {
  const group = new THREE.Group();
  const offset = 0.864;
  const coords: [number, number][] = [
    [-offset, offset],
    [offset, offset],
    [-offset, -offset],
    [offset, -offset],
  ];

  // Cincin chamfer tipis tepat di tepi lubang counterbore
  const rimGeo = new THREE.TorusGeometry(0.043, 0.0032, 10, 28);
  // Alas gelap lubang counterbore
  const floorGeo = new THREE.CylinderGeometry(0.043, 0.043, 0.004, 24);
  floorGeo.rotateX(Math.PI / 2);
  // Kepala sekrup logam tertanam di bawah permukaan (z = -0.007)
  const headGeo = new THREE.CylinderGeometry(0.032, 0.035, 0.014, 24);
  headGeo.rotateX(Math.PI / 2);
  // Soket heksagonal cekung
  const hexGeo = new THREE.CylinderGeometry(0.0165, 0.0165, 0.006, 6);
  hexGeo.rotateX(Math.PI / 2);

  for (const [x, y] of coords) {
    const screw = new THREE.Group();
    screw.position.set(x, y, 0);

    const rim = new THREE.Mesh(rimGeo, countersinkMat);
    rim.position.z = -0.0015;

    const floor = new THREE.Mesh(floorGeo, socketMat);
    floor.position.z = -0.021;

    const head = new THREE.Mesh(headGeo, boltMat);
    head.position.z = -0.012;

    const hex = new THREE.Mesh(hexGeo, socketMat);
    hex.position.z = -0.0045;

    screw.add(rim, floor, head, hex);
    group.add(screw);
  }
  return group;
}

/** Membuat tekstur softbox studio bergradien lembut di atas latar gelap opak (aman untuk RGBE PMREM r134). */
function createSoftboxTexture(innerColor: string, midColor: string): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#090808';
  ctx.fillRect(0, 0, size, size);

  const grad = ctx.createRadialGradient(size / 2, size / 2, size * 0.04, size / 2, size / 2, size * 0.48);
  grad.addColorStop(0, innerColor);
  grad.addColorStop(0.45, midColor);
  grad.addColorStop(0.82, '#1a1714');
  grad.addColorStop(1, '#090808');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.encoding = THREE.sRGBEncoding;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Lingkungan studio PMREM lembut bergradien (softbox lebar & feathered, 100% opak)
 * agar aluminium grafit memantulkan bentuk cahaya yang lebar dan lembut dengan garis tipis di bevel.
 */
export function createStudioEnvironment(renderer: THREE.WebGLRenderer): THREE.WebGLRenderTarget {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x090808);

  const warmTex = createSoftboxTexture('#fff3e0', '#b8a084');
  const stripTex = createSoftboxTexture('#f7e8d4', '#8e7c68');
  const coolTex = createSoftboxTexture('#c9d1dc', '#5d6672');

  const addSoftbox = (
    w: number,
    h: number,
    pos: [number, number, number],
    tex: THREE.CanvasTexture,
    gain: number
  ) => {
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({
        map: tex,
        color: new THREE.Color(gain, gain, gain),
      })
    );
    mesh.position.set(...pos);
    mesh.lookAt(0, 0, 0);
    envScene.add(mesh);
  };

  // Key softbox hangat lebar dari kiri atas (sumber cahaya utama studio fotografi)
  addSoftbox(11.5, 8.5, [-6.5, 6.2, 5.8], warmTex, 2.25);

  // Strip diffuser atas lembut (cukup untuk garis kilau tipis di tepi bevel, tidak membakar highlight)
  addSoftbox(11.0, 2.4, [-1.5, 9.0, 1.8], stripTex, 1.25);

  // Fill lembut kanan (menjaga bentuk sisi kanan tetap terbaca dengan kontras gelap)
  addSoftbox(7.5, 9.0, [8.8, 1.5, 3.4], coolTex, 0.72);

  // Rim halus belakang atas (memisahkan siluet atas kubus dari latar grafit)
  addSoftbox(10.5, 3.2, [1.8, 5.2, -8.5], warmTex, 1.25);

  // Pantulan lantai studio hangat samar
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(26, 26),
    new THREE.MeshBasicMaterial({ color: 0x151312 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -6.5;
  envScene.add(floor);

  const rt = pmrem.fromScene(envScene, 0.045);
  pmrem.dispose();

  warmTex.dispose();
  stripTex.dispose();
  coolTex.dispose();

  envScene.traverse(obj => {
    if (obj instanceof THREE.Mesh) {
      obj.geometry.dispose();
      if (Array.isArray(obj.material)) obj.material.forEach(m => m.dispose());
      else obj.material.dispose();
    }
  });

  return rt;
}
