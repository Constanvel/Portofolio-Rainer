import * as THREE from 'three';
import { projects } from '../content';
import { CUBE_FACES, FACE_ORDER, type FaceId } from '../faces';
import {
  createEmbossedRGeometry,
  createHollowRoundedChassisGeometry,
  createInnerBayWallGeometry,
  createNotchedTicketGeometry,
  createOuterFacePlateGeometry,
  createPolishedInnerLipGeometry,
  createRecessedScrewMeshes,
  createSeamGrooveGeometry,
  createStudioEnvironment,
} from './geometry';
import {
  createArchiveSheetTexture,
  createContactNameplateTextures,
  createHyTrackTicketTexture,
  createLeatheretteMaps,
  createMattePaperNormalMap,
  createSagaraFaceTexture,
  createSatinAluminumMaps,
  createSchoolTourLayers,
  createStudioShadowRigTextures,
  getArchiveProjects,
  loadImage,
} from './textures';

export interface CubeEngineOptions {
  initialFace: FaceId;
  reducedMotion: boolean;
  onFaceSettled: (face: FaceId) => void;
  onFirstRender?: () => void;
  onError?: (reason: string) => void;
}

export interface CubeEngineHandle {
  setFace: (face: FaceId, immediate?: boolean) => void;
  getFace: () => FaceId;
  getTargetFace: () => FaceId;
  setPaused: (paused: boolean) => void;
  setReducedMotion: (reduced: boolean) => void;
  resize: () => void;
  dispose: () => void;
}

const WORLD_X = new THREE.Vector3(1, 0, 0);
const WORLD_Y = new THREE.Vector3(0, 1, 0);
const WORLD_Z = new THREE.Vector3(0, 0, 1);

// Sudut tiga perempat studio: sisi aktif dominan & tegak lurus, sebagian sisi kanan & atas terlihat memberi kedalaman.
const Q_SHOWCASE = new THREE.Quaternion()
  .setFromAxisAngle(WORLD_X, 0.265)
  .multiply(new THREE.Quaternion().setFromAxisAngle(WORLD_Y, -0.425))
  .normalize();

const FACE_ALIGN: Record<FaceId, THREE.Quaternion> = {
  front: new THREE.Quaternion(),
  right: new THREE.Quaternion().setFromAxisAngle(WORLD_Y, -Math.PI / 2),
  back: new THREE.Quaternion().setFromAxisAngle(WORLD_Y, Math.PI),
  left: new THREE.Quaternion().setFromAxisAngle(WORLD_Y, Math.PI / 2),
  top: new THREE.Quaternion().setFromAxisAngle(WORLD_X, Math.PI / 2),
  bottom: new THREE.Quaternion().setFromAxisAngle(WORLD_X, -Math.PI / 2),
};

const FACE_TARGET: Record<FaceId, THREE.Quaternion> = {
  front: Q_SHOWCASE.clone().multiply(FACE_ALIGN.front).normalize(),
  right: Q_SHOWCASE.clone().multiply(FACE_ALIGN.right).normalize(),
  back: Q_SHOWCASE.clone().multiply(FACE_ALIGN.back).normalize(),
  left: Q_SHOWCASE.clone().multiply(FACE_ALIGN.left).normalize(),
  top: Q_SHOWCASE.clone().multiply(FACE_ALIGN.top).normalize(),
  bottom: Q_SHOWCASE.clone().multiply(FACE_ALIGN.bottom).normalize(),
};

const FACE_MOUNT: Record<FaceId, { pos: [number, number, number]; rot: [number, number, number] }> = {
  front: { pos: [0, 0, 1], rot: [0, 0, 0] },
  right: { pos: [1, 0, 0], rot: [0, Math.PI / 2, 0] },
  back: { pos: [0, 0, -1], rot: [0, Math.PI, 0] },
  left: { pos: [-1, 0, 0], rot: [0, -Math.PI / 2, 0] },
  top: { pos: [0, 1, 0], rot: [-Math.PI / 2, 0, 0] },
  bottom: { pos: [0, -1, 0], rot: [Math.PI / 2, 0, 0] },
};

const FACE_NORMALS: Record<FaceId, THREE.Vector3> = {
  front: new THREE.Vector3(0, 0, 1),
  right: new THREE.Vector3(1, 0, 0),
  back: new THREE.Vector3(0, 0, -1),
  left: new THREE.Vector3(-1, 0, 0),
  top: new THREE.Vector3(0, 1, 0),
  bottom: new THREE.Vector3(0, -1, 0),
};

const FLOOR_Y = -1.365;
const MIN_CORNER_CLEARANCE = -1.34;

const DRAG_THRESHOLD_PX = 7;
const DRAG_SENSITIVITY = 0.0068;
const INERTIA_DAMPING = 7.4;
const INERTIA_MIN_SPEED = 0.42;
const INERTIA_MAX_SECONDS = 0.36;
const SNAP_DURATION_MS = 540;
const INTRO_DURATION_MS = 920;

const easeOutQuart = (t: number) => 1 - Math.pow(1 - t, 4);
const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

function ensureSameHemisphere(from: THREE.Quaternion, to: THREE.Quaternion): THREE.Quaternion {
  const out = to.clone();
  if (from.dot(out) < 0) {
    out.set(-out.x, -out.y, -out.z, -out.w);
  }
  return out;
}

function findNearestFace(q: THREE.Quaternion): FaceId {
  const tmp = new THREE.Vector3();
  let bestFace: FaceId = 'front';
  let bestDot = -Infinity;
  for (const id of FACE_ORDER) {
    tmp.copy(FACE_NORMALS[id]).applyQuaternion(q);
    const d = tmp.dot(WORLD_Z);
    if (d > bestDot) {
      bestDot = d;
      bestFace = id;
    }
  }
  return bestFace;
}

/**
 * Mesin Three.js satu canvas untuk "Arsip Enam Sisi".
 * - Bodi aluminium grafit ber-bevel halus multi-segmen (normal analitis mulus melintasi sudut).
 * - Profil kedalaman nyata pada 6 sisi: bodi luar → sambungan tipis → bibir logam poles → rongga dalam → panel karya.
 * - Bayangan kontak lembut di lantai studio tanpa siluet tajam; render berhenti otomatis saat diam/tersembunyi.
 */
export function createArchiveCube(container: HTMLElement, options: CubeEngineOptions): CubeEngineHandle {
  let disposed = false;
  let paused = false;
  let tabHidden = document.hidden;
  let inViewport = true;
  let reducedMotion = options.reducedMotion;
  let firstRendered = false;

  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
  } catch (err) {
    options.onError?.(err instanceof Error ? err.message : 'WebGL tidak tersedia');
    return {
      setFace: () => {},
      getFace: () => options.initialFace,
      getTargetFace: () => options.initialFace,
      setPaused: () => {},
      setReducedMotion: () => {},
      resize: () => {},
      dispose: () => {},
    };
  }

  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.setClearColor(0x000000, 0);

  const canvas = renderer.domElement;
  canvas.className = 'stage__canvas';
  canvas.setAttribute('aria-hidden', 'true');
  container.appendChild(canvas);

  const isMobileDevice = window.matchMedia('(max-width: 767px)').matches;
  const maxAniso = Math.min(renderer.capabilities.getMaxAnisotropy(), isMobileDevice ? 4 : 8);

  const scene = new THREE.Scene();
  const envTarget = createStudioEnvironment(renderer);
  scene.environment = envTarget.texture;

  const camera = new THREE.PerspectiveCamera(27, 1, 0.5, 40);
  camera.position.set(0, 0.14, 6.4);
  camera.lookAt(0, -0.06, 0);

  // ─── PENCAHAYAAN STUDIO HANGAT TERKALIBRASI ───────────────────────────────
  // Key light hangat lebar dari kiri atas (mengikuti arah pencahayaan referensi)
  const keyLight = new THREE.DirectionalLight(0xfff0d8, 1.68);
  keyLight.position.set(-4.2, 5.4, 4.6);
  keyLight.castShadow = true;
  const shadowRes = isMobileDevice ? 512 : 1024;
  keyLight.shadow.mapSize.set(shadowRes, shadowRes);
  keyLight.shadow.camera.near = 1.5;
  keyLight.shadow.camera.far = 16;
  keyLight.shadow.camera.left = -3.2;
  keyLight.shadow.camera.right = 3.2;
  keyLight.shadow.camera.top = 3.2;
  keyLight.shadow.camera.bottom = -3.2;
  keyLight.shadow.bias = -0.0006;
  scene.add(keyLight);

  // Fill lembut dari kanan agar sisi samping tetap terbaca tanpa menghilangkan kedalaman bayangan
  const fillLight = new THREE.DirectionalLight(0xd9e0e8, 0.36);
  fillLight.position.set(5.4, 1.2, 3.2);
  scene.add(fillLight);

  // Cahaya tepi halus dari belakang-atas untuk memisahkan kubus dari latar grafit gelap
  const rimLight = new THREE.DirectionalLight(0xffe6c8, 0.58);
  rimLight.position.set(2.4, 3.8, -4.8);
  scene.add(rimLight);

  const hemiLight = new THREE.HemisphereLight(0xfef2df, 0x100f0e, 0.32);
  scene.add(hemiLight);

  // ─── RIG BAYANGAN KONTAK & LANTAI STUDIO LEMBUT ───────────────────────────
  const shadowRig = createStudioShadowRigTextures();

  // Sorotan studio hangat jatuh halus di permukaan lantai kiri-depan alas kubus
  const floorGlowMat = new THREE.MeshBasicMaterial({
    map: shadowRig.studioGlow,
    transparent: true,
    depthWrite: false,
    opacity: 0.92,
  });
  const floorGlow = new THREE.Mesh(new THREE.PlaneGeometry(11.5, 11.5), floorGlowMat);
  floorGlow.rotation.x = -Math.PI / 2;
  floorGlow.position.set(-0.08, FLOOR_Y - 0.006, 0.16);
  scene.add(floorGlow);

  // Bayangan kontak pekat di bawah kubus yang melembut mulus saat menjauh dari alas (tanpa siluet tajam)
  const contactShadowMat = new THREE.MeshBasicMaterial({
    map: shadowRig.contactShadow,
    transparent: true,
    depthWrite: false,
    opacity: 0.96,
  });
  const contactShadow = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 6.4), contactShadowMat);
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.set(0.24, FLOOR_Y, 0.06);
  scene.add(contactShadow);

  // ─── KUBUS ARSIP ENAM SISI ────────────────────────────────────────────────
  const cubeRoot = new THREE.Group();
  scene.add(cubeRoot);

  const disposableTextures: THREE.Texture[] = [shadowRig.contactShadow, shadowRig.studioGlow];
  const disposableGeometries: THREE.BufferGeometry[] = [];
  const disposableMaterials: THREE.Material[] = [floorGlowMat, contactShadowMat];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    disposableGeometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    disposableMaterials.push(m);
    return m;
  };
  const trackTex = <T extends THREE.Texture>(t: T): T => {
    disposableTextures.push(t);
    return t;
  };

  // Peta permukaan PBR linear-data (normal map & roughness map)
  const satinMetal = createSatinAluminumMaps();
  trackTex(satinMetal.roughnessMap);
  trackTex(satinMetal.normalMap);

  const leather = createLeatheretteMaps();
  trackTex(leather.roughnessMap);
  trackTex(leather.normalMap);

  const paperNormal = createMattePaperNormalMap();
  trackTex(paperNormal);

  // 1. Aluminium grafit satin (bodi luar & pelat luar 6 sisi)
  const satinBodyMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x262423,
      metalness: 0.88,
      roughness: 0.36,
      roughnessMap: satinMetal.roughnessMap,
      normalMap: satinMetal.normalMap,
      normalScale: new THREE.Vector2(0.18, 0.18),
      envMapIntensity: 1.05,
    })
  );

  // 2. Logam poles (bibir bevel dalam & cincin countersink sekrup — garis highlight tipis & presisi)
  const polishedLipMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x4c4741,
      metalness: 0.94,
      roughness: 0.19,
      normalMap: satinMetal.normalMap,
      normalScale: new THREE.Vector2(0.06, 0.06),
      envMapIntensity: 1.12,
    })
  );

  // 3. Celah sambungan tipis & dinding rongga anodized gelap
  const seamMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x0a0909,
      metalness: 0.3,
      roughness: 0.88,
      envMapIntensity: 0.25,
    })
  );

  const innerBayMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x161514,
      metalness: 0.42,
      roughness: 0.72,
      envMapIntensity: 0.45,
    })
  );

  // Material sekrup tertanam
  const screwBoltMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x3b3835,
      metalness: 0.9,
      roughness: 0.28,
      envMapIntensity: 0.95,
    })
  );
  const screwSocketMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x090808,
      metalness: 0.25,
      roughness: 0.92,
      envMapIntensity: 0.2,
    })
  );

  // Inti dalam kubus kedap cahaya di belakang keenam rongga
  const coreMesh = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.5, 1.5, 1.5)), innerBayMat);
  coreMesh.castShadow = true;
  cubeRoot.add(coreMesh);

  // Cangkang bevel luar berkelanjutan 7-segmen (semua 12 tepi & 8 sudut halus tanpa bidang patah)
  const hollowChassis = new THREE.Mesh(trackGeo(createHollowRoundedChassisGeometry()), satinBodyMat);
  hollowChassis.castShadow = true;
  hollowChassis.receiveShadow = true;
  cubeRoot.add(hollowChassis);

  // Geometri bersama untuk profil kedalaman tiap sisi (proporsi identik di keenam sisi)
  const outerFacePlateGeo = trackGeo(createOuterFacePlateGeometry());
  const seamGrooveGeo = trackGeo(createSeamGrooveGeometry());
  const polishedLipGeo = trackGeo(createPolishedInnerLipGeometry());
  const innerBayWallGeo = trackGeo(createInnerBayWallGeometry());

  const hitPlaneGeo = trackGeo(new THREE.PlaneGeometry(1.94, 1.94));
  const hitPlaneMat = trackMat(new THREE.MeshBasicMaterial({ visible: false }));
  const hitTargets: THREE.Mesh[] = [];
  const faceGroups = {} as Record<FaceId, THREE.Group>;

  for (const face of CUBE_FACES) {
    const mount = FACE_MOUNT[face.id];
    const group = new THREE.Group();
    group.position.set(...mount.pos);
    group.rotation.set(...mount.rot);
    cubeRoot.add(group);
    faceGroups[face.id] = group;

    // Lapisan 1: Pelat datar bodi luar (dengan 4 counterbore sekrup mesin)
    const outerPlate = new THREE.Mesh(outerFacePlateGeo, satinBodyMat);
    outerPlate.castShadow = true;
    outerPlate.receiveShadow = true;
    group.add(outerPlate);

    // Lapisan 2: Sambungan tipis gelap antara bodi dan bingkai dalam
    const seam = new THREE.Mesh(seamGrooveGeo, seamMat);
    group.add(seam);

    // Lapisan 3: Bibir bevel logam poles multi-segmen (highlight halus mengelilingi bukaan)
    const polishedLip = new THREE.Mesh(polishedLipGeo, polishedLipMat);
    polishedLip.castShadow = true;
    polishedLip.receiveShadow = true;
    group.add(polishedLip);

    // Lapisan 4: Dinding bingkai dalam cekung
    const bayWall = new THREE.Mesh(innerBayWallGeo, innerBayMat);
    bayWall.receiveShadow = true;
    group.add(bayWall);

    // 4 sekrup hex tertanam rata di dalam counterbore sudut
    const screws = createRecessedScrewMeshes(polishedLipMat, screwBoltMat, screwSocketMat);
    group.add(screws);

    // Bidang raycast untuk klik sisi miring
    const hitPlane = new THREE.Mesh(hitPlaneGeo, hitPlaneMat);
    hitPlane.position.z = 0.015;
    hitPlane.userData.faceId = face.id;
    group.add(hitPlane);
    hitTargets.push(hitPlane);
  }

  // ─── ISI KHUSUS 6 SISI (PANEL KARYA MASUK KE DALAM RONGGA) ───────────────

  // 1. DEPAN · School Tour (diorama kampus berlapis + kaca anti-reflektif sangat halus)
  const frontGroup = faceGroups.front;
  const schoolBackdropMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.9,
      metalness: 0.0,
      envMapIntensity: 0.25,
    })
  );
  const schoolReliefMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      transparent: true,
      alphaTest: 0.05,
      roughness: 0.86,
      metalness: 0.0,
      envMapIntensity: 0.24,
    })
  );

  const schoolBackdrop = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(1.56, 1.56)), schoolBackdropMat);
  schoolBackdrop.position.z = -0.21;
  schoolBackdrop.receiveShadow = true;
  frontGroup.add(schoolBackdrop);

  const schoolPlinth = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(1.55, 0.13, 0.13)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x55504a, roughness: 0.88, metalness: 0.08 }))
  );
  schoolPlinth.position.set(0, -0.71, -0.145);
  schoolPlinth.receiveShadow = true;
  frontGroup.add(schoolPlinth);

  const schoolRelief = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(1.55, 1.55)), schoolReliefMat);
  schoolRelief.position.z = -0.11;
  schoolRelief.castShadow = true;
  schoolRelief.receiveShadow = true;
  frontGroup.add(schoolRelief);

  // Lapisan kaca protektif ultra-halus (hanya refleksi tepi tipis tanpa mengurangi keterbacaan)
  const subtleGlassMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.035,
      roughness: 0.1,
      metalness: 0.0,
      reflectivity: 0.45,
      depthWrite: false,
      envMapIntensity: 0.55,
    })
  );
  const frontGlass = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(1.54, 1.54)), subtleGlassMat);
  frontGlass.position.z = -0.048;
  frontGroup.add(frontGlass);

  // 2. KANAN · HyTrack (kertas tiket matte B-014 berlekuk di dalam rongga gelap)
  const rightGroup = faceGroups.right;
  const rightBacking = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(1.56, 1.56)), innerBayMat);
  rightBacking.position.z = -0.215;
  rightBacking.receiveShadow = true;
  rightGroup.add(rightBacking);

  const hytrackCardMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.94,
      metalness: 0.0,
      normalMap: paperNormal,
      normalScale: new THREE.Vector2(0.14, 0.14),
      envMapIntensity: 0.2,
    })
  );
  const hytrackSideMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x999e8d,
      roughness: 0.92,
      metalness: 0.0,
      envMapIntensity: 0.2,
    })
  );
  const ticketGeo = trackGeo(createNotchedTicketGeometry(1.38, 1.45, 0.036));
  const ticketMesh = new THREE.Mesh(ticketGeo, [hytrackCardMat, hytrackSideMat]);
  ticketMesh.position.z = -0.145;
  ticketMesh.castShadow = true;
  ticketMesh.receiveShadow = true;
  rightGroup.add(ticketMesh);

  // 3. KIRI · SAGARA (panel cetak layanan matte + lencana konsultasi timbul)
  const leftGroup = faceGroups.left;
  const sagaraMainMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.84,
      metalness: 0.0,
      envMapIntensity: 0.24,
    })
  );
  const sagaraPlate = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.52, 1.52, 0.04)), [
    innerBayMat,
    innerBayMat,
    innerBayMat,
    innerBayMat,
    sagaraMainMat,
    innerBayMat,
  ]);
  sagaraPlate.position.z = -0.155;
  sagaraPlate.receiveShadow = true;
  leftGroup.add(sagaraPlate);

  const sagaraBadgeMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.8,
      metalness: 0.0,
      envMapIntensity: 0.22,
    })
  );
  const sagaraBadge = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.56, 0.28, 0.024)), [
    innerBayMat,
    innerBayMat,
    innerBayMat,
    innerBayMat,
    sagaraBadgeMat,
    innerBayMat,
  ]);
  sagaraBadge.position.set(0.38, -0.48, -0.1);
  sagaraBadge.castShadow = true;
  leftGroup.add(sagaraBadge);

  // 4. BELAKANG · Arsip (4 lembar folio proyek bertingkat di dalam rongga)
  const backGroup = faceGroups.back;
  const backBacking = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(1.56, 1.56)), innerBayMat);
  backBacking.position.z = -0.215;
  backBacking.receiveShadow = true;
  backGroup.add(backBacking);

  const archiveRail = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.36, 0.045, 0.036)), polishedLipMat);
  archiveRail.position.set(0, 0.69, -0.15);
  backGroup.add(archiveRail);

  const archiveProjects = getArchiveProjects();
  const archiveSheetMats: THREE.MeshStandardMaterial[] = [];
  const sheetEdgeMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xc5bcb0, roughness: 0.9 }));
  const sheetGeo = trackGeo(new THREE.BoxGeometry(0.64, 0.72, 0.016));

  const sheetLayouts: { x: number; y: number; z: number; rz: number }[] = [
    { x: -0.35, y: 0.32, z: -0.175, rz: 0.048 },
    { x: 0.35, y: 0.3, z: -0.145, rz: -0.042 },
    { x: -0.34, y: -0.35, z: -0.115, rz: -0.032 },
    { x: 0.35, y: -0.34, z: -0.088, rz: 0.038 },
  ];

  archiveProjects.slice(0, 4).forEach((_, i) => {
    const mat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        roughness: 0.9,
        metalness: 0.0,
        normalMap: paperNormal,
        normalScale: new THREE.Vector2(0.08, 0.08),
        envMapIntensity: 0.22,
      })
    );
    archiveSheetMats.push(mat);
    const sheet = new THREE.Mesh(sheetGeo, [
      sheetEdgeMat,
      sheetEdgeMat,
      sheetEdgeMat,
      sheetEdgeMat,
      mat,
      sheetEdgeMat,
    ]);
    const layout = sheetLayouts[i];
    sheet.position.set(layout.x, layout.y, layout.z);
    sheet.rotation.z = layout.rz;
    sheet.castShadow = true;
    sheet.receiveShadow = true;
    backGroup.add(sheet);
  });

  // 5. ATAS · Tentang (pelat kulit kamera hitam matte bertekstur mikro + monogram R sedikit timbul)
  const topGroup = faceGroups.top;
  const topPlateMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x161514,
      metalness: 0.06,
      roughness: 0.92,
      roughnessMap: leather.roughnessMap,
      normalMap: leather.normalMap,
      normalScale: new THREE.Vector2(0.45, 0.45),
      envMapIntensity: 0.32,
    })
  );
  const topPlate = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(1.56, 1.56)), topPlateMat);
  topPlate.position.z = -0.062;
  topPlate.receiveShadow = true;
  topGroup.add(topPlate);

  const monogramMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xa69f95,
      metalness: 0.93,
      roughness: 0.23,
      roughnessMap: satinMetal.roughnessMap,
      envMapIntensity: 1.35,
    })
  );
  const monogramGeo = trackGeo(createEmbossedRGeometry());
  const monogramMesh = new THREE.Mesh(monogramGeo, monogramMat);
  monogramMesh.scale.set(0.66, 0.66, 0.72);
  monogramMesh.position.set(0, 0.02, -0.044);
  monogramMesh.castShadow = true;
  monogramMesh.receiveShadow = true;
  topGroup.add(monogramMesh);

  // 6. BAWAH · Kontak (pelat nama logam terukir sederhana dengan 2 sekrup kiri-kanan)
  const bottomGroup = faceGroups.bottom;
  const nameplateTex = createContactNameplateTextures(maxAniso);
  trackTex(nameplateTex.map);
  trackTex(nameplateTex.normalMap);

  const nameplateMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: nameplateTex.map,
      normalMap: nameplateTex.normalMap,
      normalScale: new THREE.Vector2(0.35, 0.35),
      metalness: 0.76,
      roughness: 0.38,
      envMapIntensity: 0.95,
    })
  );
  const nameplateMesh = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.52, 1.52, 0.036)), [
    polishedLipMat,
    polishedLipMat,
    polishedLipMat,
    polishedLipMat,
    nameplateMat,
    innerBayMat,
  ]);
  nameplateMesh.position.z = -0.092;
  nameplateMesh.receiveShadow = true;
  bottomGroup.add(nameplateMesh);

  const plateScrewGeo = trackGeo(new THREE.CylinderGeometry(0.028, 0.03, 0.012, 18));
  plateScrewGeo.rotateX(Math.PI / 2);
  for (const sx of [-0.62, 0.62]) {
    const ps = new THREE.Mesh(plateScrewGeo, screwBoltMat);
    ps.position.set(sx, 0, -0.072);
    bottomGroup.add(ps);
  }

  // ─── PEMUATAN TEKSTUR ASET ASLI ASINKRON ──────────────────────────────────
  const replaceMap = (mat: THREE.MeshStandardMaterial, nextTex: THREE.Texture) => {
    const prev = mat.map;
    mat.map = trackTex(nextTex);
    mat.needsUpdate = true;
    if (prev) {
      const idx = disposableTextures.indexOf(prev);
      if (idx >= 0) disposableTextures.splice(idx, 1);
      prev.dispose();
    }
  };

  const applyInitialTextures = () => {
    const st = createSchoolTourLayers(null, maxAniso);
    replaceMap(schoolBackdropMat, st.backdrop);
    replaceMap(schoolReliefMat, st.relief);

    replaceMap(hytrackCardMat, createHyTrackTicketTexture(null, maxAniso));

    const sg = createSagaraFaceTexture(null, maxAniso);
    replaceMap(sagaraMainMat, sg.main);
    replaceMap(sagaraBadgeMat, sg.badge);

    archiveProjects.slice(0, 4).forEach((proj, idx) => {
      replaceMap(archiveSheetMats[idx], createArchiveSheetTexture(proj, idx, null, maxAniso));
    });
  };
  applyInitialTextures();

  const loadAsyncAssets = async () => {
    const [smkImg, hyImg, sagaraImg, ...archiveImgs] = await Promise.all([
      loadImage(projects[0]?.image || ''),
      loadImage(projects[1]?.image || ''),
      loadImage(projects[2]?.image || ''),
      ...archiveProjects.slice(0, 4).map(p => loadImage(p.image || '')),
    ]);
    if (disposed) return;

    if (smkImg) {
      const st = createSchoolTourLayers(smkImg, maxAniso);
      replaceMap(schoolBackdropMat, st.backdrop);
      replaceMap(schoolReliefMat, st.relief);
    }

    if (hyImg) {
      replaceMap(hytrackCardMat, createHyTrackTicketTexture(hyImg, maxAniso));
    }

    if (sagaraImg) {
      const sg = createSagaraFaceTexture(sagaraImg, maxAniso);
      replaceMap(sagaraMainMat, sg.main);
      replaceMap(sagaraBadgeMat, sg.badge);
    }

    archiveProjects.slice(0, 4).forEach((proj, idx) => {
      if (archiveImgs[idx]) {
        replaceMap(archiveSheetMats[idx], createArchiveSheetTexture(proj, idx, archiveImgs[idx], maxAniso));
      }
    });

    requestRender();
  };

  // ─── STATE ROTASI & INTERAKSI QUATERNION ──────────────────────────────────
  type MotionMode = 'idle' | 'intro' | 'dragging' | 'inertia' | 'snapping';
  let mode: MotionMode = 'idle';
  let settledFace: FaceId = options.initialFace;
  let targetFace: FaceId = options.initialFace;

  let animStartMs = 0;
  let animDurationMs = SNAP_DURATION_MS;
  const animFromQ = new THREE.Quaternion();
  const animToQ = new THREE.Quaternion();
  let animMidQ: THREE.Quaternion | null = null;
  let notifiedTarget = false;

  let velY = 0;
  let velX = 0;
  let inertiaElapsed = 0;

  if (reducedMotion) {
    cubeRoot.quaternion.copy(FACE_TARGET[settledFace]);
    mode = 'idle';
  } else {
    const introOffset = new THREE.Quaternion()
      .setFromAxisAngle(WORLD_Y, 0.42)
      .multiply(new THREE.Quaternion().setFromAxisAngle(WORLD_X, -0.14));
    animFromQ.copy(introOffset).multiply(FACE_TARGET[settledFace]).normalize();
    animToQ.copy(ensureSameHemisphere(animFromQ, FACE_TARGET[settledFace]));
    animMidQ = null;
    cubeRoot.quaternion.copy(animFromQ);
    animStartMs = performance.now();
    animDurationMs = INTRO_DURATION_MS;
    mode = 'intro';
  }

  let rafId = 0;
  let lastFrameMs = 0;
  let dirty = true;

  const isActive = () => !disposed && !paused && !tabHidden && inViewport;

  // Jaga agar jarak ke lantai tipis saat diam, namun sudut kubus tidak pernah menembus lantai saat berputar
  const cornerCheck = new THREE.Vector3();
  const updateGroundingAndShadow = () => {
    let lowestY = Infinity;
    for (const sx of [-1, 1]) {
      for (const sy of [-1, 1]) {
        for (const sz of [-1, 1]) {
          cornerCheck.set(sx, sy, sz).applyQuaternion(cubeRoot.quaternion);
          if (cornerCheck.y < lowestY) lowestY = cornerCheck.y;
        }
      }
    }
    const lift = lowestY < MIN_CORNER_CLEARANCE ? MIN_CORNER_CLEARANCE - lowestY : 0;
    cubeRoot.position.y = lift;

    // Saat kubus terangkat tipis ketika sudut berputar ke bawah, bayangan kontak melembut proporsional
    const scaleBoost = 1 + lift * 0.28;
    contactShadow.scale.set(scaleBoost, scaleBoost, 1);
    contactShadowMat.opacity = Math.max(0.68, 0.94 - lift * 0.45);
  };

  const renderNow = () => {
    if (disposed) return;
    updateGroundingAndShadow();
    renderer.render(scene, camera);
    dirty = false;
    if (!firstRendered) {
      firstRendered = true;
      options.onFirstRender?.();
    }
  };

  const scheduleLoop = () => {
    if (rafId || !isActive()) return;
    lastFrameMs = performance.now();
    rafId = window.requestAnimationFrame(tick);
  };

  function requestRender() {
    dirty = true;
    scheduleLoop();
  }

  const stopLoop = () => {
    if (rafId) {
      window.cancelAnimationFrame(rafId);
      rafId = 0;
    }
  };

  const beginSnapTo = (nextFace: FaceId, immediate = false) => {
    targetFace = nextFace;
    const goal = FACE_TARGET[nextFace];

    if (immediate || reducedMotion) {
      cubeRoot.quaternion.copy(goal);
      mode = 'idle';
      if (settledFace !== nextFace) {
        settledFace = nextFace;
        options.onFaceSettled(nextFace);
      }
      requestRender();
      return;
    }

    animFromQ.copy(cubeRoot.quaternion).normalize();
    animToQ.copy(ensureSameHemisphere(animFromQ, goal));
    const dot = Math.abs(animFromQ.dot(animToQ));

    if (dot < 0.14) {
      const fromNormal = FACE_NORMALS[findNearestFace(animFromQ)];
      const toNormal = FACE_NORMALS[nextFace];
      const viaFace: FaceId =
        Math.abs(fromNormal.y) > 0.5 || Math.abs(toNormal.y) > 0.5 ? 'front' : 'right';
      animMidQ = ensureSameHemisphere(animFromQ, FACE_TARGET[viaFace]);
      animDurationMs = 680;
    } else {
      animMidQ = null;
      const angle = 2 * Math.acos(Math.min(1, dot));
      animDurationMs = Math.max(360, Math.min(620, 260 + (angle / Math.PI) * 380));
    }

    animStartMs = performance.now();
    notifiedTarget = false;
    mode = 'snapping';
    scheduleLoop();
  };

  const tmpQ1 = new THREE.Quaternion();
  const tmpQ2 = new THREE.Quaternion();

  const tick = (now: number) => {
    rafId = 0;
    if (!isActive()) return;

    const dt = Math.min(0.05, Math.max(0.001, (now - lastFrameMs) / 1000));
    lastFrameMs = now;

    if (mode === 'intro') {
      const t = Math.min(1, (now - animStartMs) / animDurationMs);
      const eased = easeOutQuart(t);
      cubeRoot.quaternion.copy(animFromQ).slerp(animToQ, eased);
      dirty = true;
      if (t >= 1) {
        cubeRoot.quaternion.copy(animToQ);
        mode = 'idle';
      }
    } else if (mode === 'inertia') {
      const decay = Math.exp(-INERTIA_DAMPING * dt);
      velY *= decay;
      velX *= decay;
      inertiaElapsed += dt;

      const stepY = new THREE.Quaternion().setFromAxisAngle(WORLD_Y, velY * dt);
      const stepX = new THREE.Quaternion().setFromAxisAngle(WORLD_X, velX * dt);
      cubeRoot.quaternion.premultiply(stepY).premultiply(stepX).normalize();
      dirty = true;

      const speed = Math.hypot(velX, velY);
      if (speed < INERTIA_MIN_SPEED || inertiaElapsed >= INERTIA_MAX_SECONDS) {
        const nearest = findNearestFace(cubeRoot.quaternion);
        beginSnapTo(nearest, false);
      }
    } else if (mode === 'snapping') {
      const t = Math.min(1, (now - animStartMs) / animDurationMs);
      const eased = animMidQ ? easeInOutCubic(t) : easeOutQuart(t);

      if (animMidQ) {
        tmpQ1.copy(animFromQ).slerp(animMidQ, eased);
        tmpQ2.copy(animMidQ).slerp(animToQ, eased);
        cubeRoot.quaternion.copy(tmpQ1).slerp(tmpQ2, eased).normalize();
      } else {
        cubeRoot.quaternion.copy(animFromQ).slerp(animToQ, eased).normalize();
      }
      dirty = true;

      if (!notifiedTarget && t >= 0.92) {
        notifiedTarget = true;
        if (settledFace !== targetFace) {
          settledFace = targetFace;
          options.onFaceSettled(targetFace);
        }
      }

      if (t >= 1) {
        cubeRoot.quaternion.copy(animToQ);
        mode = 'idle';
        if (settledFace !== targetFace) {
          settledFace = targetFace;
          options.onFaceSettled(targetFace);
        }
      }
    }

    if (dirty) {
      renderNow();
    }

    if (mode !== 'idle') {
      rafId = window.requestAnimationFrame(tick);
    }
  };

  // ─── INTERAKSI POINTER ───────────────────────────────────────────────────
  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();

  let activePointerId: number | null = null;
  let activePointerType = 'mouse';
  let lastX = 0;
  let lastY = 0;
  let totalMoved = 0;
  let lastMoveTime = 0;
  const velocitySamples: { vx: number; vy: number; t: number }[] = [];

  const raycastFace = (clientX: number, clientY: number): FaceId | null => {
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    ndc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(ndc, camera);
    const hits = raycaster.intersectObjects(hitTargets, false);
    if (!hits.length) return null;
    const hitId = hits[0].object.userData.faceId as FaceId | undefined;
    return hitId ?? null;
  };

  const onPointerDown = (e: PointerEvent) => {
    if (paused) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;

    activePointerId = e.pointerId;
    activePointerType = e.pointerType;
    lastX = e.clientX;
    lastY = e.clientY;
    totalMoved = 0;
    lastMoveTime = performance.now();
    velocitySamples.length = 0;
    velX = 0;
    velY = 0;
    mode = 'dragging';

    try {
      canvas.setPointerCapture(e.pointerId);
    } catch {
      // noop
    }
    canvas.dataset.dragging = 'true';
    requestRender();
  };

  const onPointerMove = (e: PointerEvent) => {
    if (activePointerId === e.pointerId && mode === 'dragging') {
      const now = performance.now();
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      const dt = Math.max(0.004, (now - lastMoveTime) / 1000);

      lastX = e.clientX;
      lastY = e.clientY;
      lastMoveTime = now;
      totalMoved += Math.hypot(dx, dy);

      const yawDelta = dx * DRAG_SENSITIVITY;
      const pitchDelta = activePointerType === 'touch' ? dy * DRAG_SENSITIVITY * 0.55 : dy * DRAG_SENSITIVITY;

      const qY = new THREE.Quaternion().setFromAxisAngle(WORLD_Y, yawDelta);
      const qX = new THREE.Quaternion().setFromAxisAngle(WORLD_X, pitchDelta);
      cubeRoot.quaternion.premultiply(qY).premultiply(qX).normalize();

      velocitySamples.push({ vx: pitchDelta / dt, vy: yawDelta / dt, t: now });
      while (velocitySamples.length > 5) velocitySamples.shift();

      requestRender();
      return;
    }

    if (e.pointerType === 'mouse' && mode === 'idle') {
      const hit = raycastFace(e.clientX, e.clientY);
      canvas.style.cursor = hit && hit !== settledFace ? 'pointer' : 'grab';
    }
  };

  const finishPointer = (e: PointerEvent, cancelled: boolean) => {
    if (activePointerId !== e.pointerId) return;
    activePointerId = null;
    delete canvas.dataset.dragging;
    canvas.style.cursor = 'grab';

    try {
      if (canvas.hasPointerCapture(e.pointerId)) {
        canvas.releasePointerCapture(e.pointerId);
      }
    } catch {
      // noop
    }

    if (!cancelled && totalMoved < DRAG_THRESHOLD_PX) {
      const clickedFace = raycastFace(e.clientX, e.clientY);
      if (clickedFace && clickedFace !== settledFace) {
        beginSnapTo(clickedFace, false);
        return;
      }
      beginSnapTo(settledFace, false);
      return;
    }

    if (cancelled || reducedMotion) {
      const nearest = findNearestFace(cubeRoot.quaternion);
      beginSnapTo(nearest, reducedMotion);
      return;
    }

    const now = performance.now();
    const recent = velocitySamples.filter(s => now - s.t < 110);
    if (recent.length > 0) {
      const avgY = recent.reduce((acc, s) => acc + s.vy, 0) / recent.length;
      const avgX = recent.reduce((acc, s) => acc + s.vx, 0) / recent.length;
      velY = Math.max(-7.5, Math.min(7.5, avgY * 0.65));
      velX = Math.max(-7.5, Math.min(7.5, avgX * 0.65));
    } else {
      velX = 0;
      velY = 0;
    }

    if (Math.hypot(velX, velY) > INERTIA_MIN_SPEED) {
      inertiaElapsed = 0;
      mode = 'inertia';
      scheduleLoop();
    } else {
      const nearest = findNearestFace(cubeRoot.quaternion);
      beginSnapTo(nearest, false);
    }
  };

  const onPointerUp = (e: PointerEvent) => finishPointer(e, false);
  const onPointerCancel = (e: PointerEvent) => finishPointer(e, true);

  const onContextLost = (e: Event) => {
    e.preventDefault();
    stopLoop();
    options.onError?.('Konteks WebGL terputus');
  };

  canvas.style.cursor = 'grab';
  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerup', onPointerUp);
  canvas.addEventListener('pointercancel', onPointerCancel);
  canvas.addEventListener('webglcontextlost', onContextLost);

  // ─── RESPONSIVITAS & VISIBILITAS ─────────────────────────────────────────
  const resize = () => {
    if (disposed) return;
    const width = Math.max(1, container.clientWidth);
    const height = Math.max(1, container.clientHeight);
    const isNarrow = width < 640;
    const dpr = Math.min(window.devicePixelRatio || 1, isNarrow ? 1.75 : 2);

    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height, false);

    const aspect = width / height;
    camera.aspect = aspect;

    const halfFovRad = THREE.MathUtils.degToRad(camera.fov / 2);
    const sinHalf = Math.sin(halfFovRad);
    const cubeBoundRadius = 1.54;
    const vDist = cubeBoundRadius / sinHalf;
    const hDist = cubeBoundRadius / (sinHalf * Math.min(aspect, 1));
    const baseDist = Math.max(vDist * 0.94, hDist * 1.07);

    camera.position.set(0, isNarrow ? 0.1 : 0.14, baseDist);
    camera.lookAt(0, isNarrow ? -0.02 : -0.06, 0);
    camera.updateProjectionMatrix();

    requestRender();
  };

  const resizeObserver = new ResizeObserver(() => resize());
  resizeObserver.observe(container);

  const intersectionObserver = new IntersectionObserver(
    entries => {
      const visible = entries.some(entry => entry.isIntersecting);
      inViewport = visible;
      if (!visible) stopLoop();
      else requestRender();
    },
    { threshold: 0.05 }
  );
  intersectionObserver.observe(container);

  const onVisibilityChange = () => {
    tabHidden = document.hidden;
    if (tabHidden) stopLoop();
    else requestRender();
  };
  document.addEventListener('visibilitychange', onVisibilityChange);

  resize();
  renderNow();
  if (mode !== 'idle') {
    scheduleLoop();
  }
  void loadAsyncAssets();

  return {
    setFace(face: FaceId, immediate = false) {
      if (disposed) return;
      beginSnapTo(face, immediate);
    },
    getFace() {
      return settledFace;
    },
    getTargetFace() {
      return targetFace;
    },
    setPaused(nextPaused: boolean) {
      paused = nextPaused;
      if (paused) stopLoop();
      else requestRender();
    },
    setReducedMotion(nextReduced: boolean) {
      reducedMotion = nextReduced;
      if (reducedMotion && mode !== 'idle') {
        beginSnapTo(targetFace, true);
      }
    },
    resize,
    dispose() {
      disposed = true;
      stopLoop();
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointercancel', onPointerCancel);
      canvas.removeEventListener('webglcontextlost', onContextLost);

      envTarget.dispose();
      disposableTextures.forEach(t => t.dispose());
      disposableGeometries.forEach(g => g.dispose());
      disposableMaterials.forEach(m => m.dispose());
      renderer.dispose();
      if (canvas.parentNode === container) {
        container.removeChild(canvas);
      }
    },
  };
}
