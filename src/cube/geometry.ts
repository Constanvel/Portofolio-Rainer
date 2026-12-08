import * as THREE from 'three';

function createRoundedSquareShape(half: number, radius: number): THREE.Shape {
  const s = new THREE.Shape();
  const r = Math.min(radius, half);
  s.moveTo(-half + r, -half);
  s.lineTo(half - r, -half);
  s.quadraticCurveTo(half, -half, half, -half + r);
  s.lineTo(half, half - r);
  s.quadraticCurveTo(half, half, half - r, half);
  s.lineTo(-half + r, half);
  s.quadraticCurveTo(-half, half, -half, half - r);
  s.lineTo(-half, -half + r);
  s.quadraticCurveTo(-half, -half, -half + r, -half);
  return s;
}

export const PANEL_SIZE = 1.76;
export const PANEL_THICKNESS = 0.068;
export const PANEL_BEVEL = 0.014;
export const PANEL_BASE_OFFSET = 0.96; // menciptakan celah terbuka yang jelas di sepanjang ke-12 rusuk & 8 sudut
export const PANEL_ACTIVE_ADVANCE = 0.1; // panel aktif maju sedikit ke arah pengunjung

/**
 * Panel keramik matte tipis dengan tepian bevel kecil dan sudut sedikit membulat.
 * Geometri dibagi menjadi dua grup material:
 * - group 0: wajah depan & belakang (tetapi karya ditempatkan presisi pada bidang depan tersendiri)
 * - seluruh tepi bevel halus menangkap cahaya studio yang menyebar tanpa kilau metalik keras.
 */
export function createCeramicPanelGeometry(): THREE.ExtrudeGeometry {
  const half = PANEL_SIZE / 2 - PANEL_BEVEL;
  const shape = createRoundedSquareShape(half, 0.038);

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth: PANEL_THICKNESS - PANEL_BEVEL * 2,
    bevelEnabled: true,
    bevelThickness: PANEL_BEVEL,
    bevelSize: PANEL_BEVEL,
    bevelSegments: 4,
    curveSegments: 16,
  });

  // Pusatkan ketebalan di z ∈ [-PANEL_THICKNESS/2, +PANEL_THICKNESS/2]
  geom.translate(0, 0, -(PANEL_THICKNESS - PANEL_BEVEL * 2) / 2);

  // Normalisasi UV [0..1] berdasarkan bidang X-Y agar tekstur keramik matte menempel rapi
  geom.computeBoundingBox();
  const bb = geom.boundingBox!;
  const sx = bb.max.x - bb.min.x;
  const sy = bb.max.y - bb.min.y;
  const pos = geom.attributes.position;
  const uv = geom.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    uv.setXY(i, (pos.getX(i) - bb.min.x) / sx, (pos.getY(i) - bb.min.y) / sy);
  }
  uv.needsUpdate = true;
  geom.computeVertexNormals();
  return geom;
}

/**
 * Bidang cetak karya di permukaan depan panel keramik (sedikit membulat mengikuti bevel).
 */
export function createPanelArtworkGeometry(): THREE.ShapeGeometry {
  const half = PANEL_SIZE / 2 - PANEL_BEVEL - 0.008;
  const shape = createRoundedSquareShape(half, 0.032);
  const geom = new THREE.ShapeGeometry(shape, 16);

  geom.computeBoundingBox();
  const bb = geom.boundingBox!;
  const sx = bb.max.x - bb.min.x;
  const sy = bb.max.y - bb.min.y;
  const pos = geom.attributes.position;
  const uv = geom.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    uv.setXY(i, (pos.getX(i) - bb.min.x) / sx, (pos.getY(i) - bb.min.y) / sy);
  }
  uv.needsUpdate = true;
  return geom;
}

/** Tekstur softbox siang studio opak (aman untuk RGBE PMREM Three.js r134). */
function createDiffusedLightTexture(inner: string, outer: string, bg: string): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, size, size);

  const grad = ctx.createRadialGradient(size / 2, size / 2, size * 0.06, size / 2, size / 2, size * 0.48);
  grad.addColorStop(0, inner);
  grad.addColorStop(0.55, outer);
  grad.addColorStop(1, bg);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.encoding = THREE.sRGBEncoding;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Lingkungan studio galeri gelap & menyebar (nyaman dilihat di atas latar #0F1115).
 * Menjaga tepian keramik matte tetap jelas tanpa halo putih atau cahaya menyilaukan.
 */
export function createGalleryEnvironment(renderer: THREE.WebGLRenderer): THREE.WebGLRenderTarget {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x11151d);

  const skyTex = createDiffusedLightTexture('#dce3ef', '#7f8a9e', '#11151d');
  const sideTex = createDiffusedLightTexture('#b6c1d4', '#586375', '#11151d');

  const addPanel = (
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

  // Diffuser atas-kiri-depan lembut agar tepian bevel keramik terbaca halus
  addPanel(13, 13, [-3.8, 9.2, 4.8], skyTex, 0.96);
  // Fill lembut kanan untuk membedakan bidang samping dari latar gelap
  addPanel(11, 9, [8.5, 2.8, 4.6], sideTex, 0.62);
  // Rim halus belakang atas agar siluet kubus tetap terpisah jelas dari #0F1115
  addPanel(13, 5.5, [0.5, 6.2, -8.5], sideTex, 0.82);

  // Lantai pantulan grafit gelap
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(30, 30),
    new THREE.MeshBasicMaterial({ color: 0x0d1016 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -7;
  envScene.add(floor);

  const rt = pmrem.fromScene(envScene, 0.05);
  pmrem.dispose();
  skyTex.dispose();
  sideTex.dispose();

  envScene.traverse(obj => {
    if (obj instanceof THREE.Mesh) {
      obj.geometry.dispose();
      if (Array.isArray(obj.material)) obj.material.forEach(m => m.dispose());
      else obj.material.dispose();
    }
  });

  return rt;
}
