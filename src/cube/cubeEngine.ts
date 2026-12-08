import * as THREE from 'three';
import { projects } from '../content';
import { CUBE_FACES, FACE_ORDER, type FaceId } from '../faces';
import {
  createCeramicPanelGeometry,
  createGalleryEnvironment,
  createPanelArtworkGeometry,
  PANEL_ACTIVE_ADVANCE,
  PANEL_BASE_OFFSET,
  PANEL_SIZE,
  PANEL_THICKNESS,
} from './geometry';
import {
  createAboutPanelTexture,
  createArchivePanelTexture,
  createCeramicSurfaceMaps,
  createContactPanelTexture,
  createGalleryShadowTexture,
  createHyTrackPanelTexture,
  createSagaraPanelTexture,
  createSchoolTourPanelTexture,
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
  /** Gerakkan panel aktif keluar dan putar sejajar layar, lalu kembalikan rect proyeksi layar untuk sambungan FLIP studi kasus. */
  prepareTransition: (face: FaceId) => Promise<DOMRect | null>;
  /** Kembalikan panel aktif dan kubus ke posisi galeri 3/4 saat menutup studi kasus. */
  returnFromTransition: (face: FaceId, immediate?: boolean) => void;
  setPaused: (paused: boolean) => void;
  setReducedMotion: (reduced: boolean) => void;
  resize: () => void;
  dispose: () => void;
}

const WORLD_X = new THREE.Vector3(1, 0, 0);
const WORLD_Y = new THREE.Vector3(0, 1, 0);
const WORLD_Z = new THREE.Vector3(0, 0, 1);

// Kamera sedikit dari atas dan miring tiga perempat agar 3 sisi terlihat jelas (Depan, Kanan, Atas).
const Q_SHOWCASE = new THREE.Quaternion()
  .setFromAxisAngle(WORLD_X, 0.305)
  .multiply(new THREE.Quaternion().setFromAxisAngle(WORLD_Y, -0.455))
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

const FACE_ROTATION: Record<FaceId, [number, number, number]> = {
  front: [0, 0, 0],
  right: [0, Math.PI / 2, 0],
  back: [0, Math.PI, 0],
  left: [0, -Math.PI / 2, 0],
  top: [-Math.PI / 2, 0, 0],
  bottom: [Math.PI / 2, 0, 0],
};

const FACE_NORMALS: Record<FaceId, THREE.Vector3> = {
  front: new THREE.Vector3(0, 0, 1),
  right: new THREE.Vector3(1, 0, 0),
  back: new THREE.Vector3(0, 0, -1),
  left: new THREE.Vector3(-1, 0, 0),
  top: new THREE.Vector3(0, 1, 0),
  bottom: new THREE.Vector3(0, -1, 0),
};

const FLOOR_Y = -1.46;
const MIN_CORNER_CLEARANCE = -1.42;

const DRAG_THRESHOLD_PX = 7;
const DRAG_SENSITIVITY = 0.0065;
const INERTIA_DAMPING = 7.8;
const INERTIA_MIN_SPEED = 0.4;
const INERTIA_MAX_SECONDS = 0.34;
const SNAP_DURATION_MS = 500;
const TRANSITION_DURATION_MS = 340;
const PANEL_PULLOUT_OFFSET = 0.52;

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
 * Mesin Three.js satu canvas untuk "Galeri Spasial Rainer".
 * - Kubus terbuka dari 6 panel keramik matte tipis dengan celah jelas di sudut.
 * - Panel aktif maju sedikit; saat membuka studi kasus, panel keluar & sejajar layar lalu mengembalikan rect layar.
 * - Tanpa putaran otomatis; render berhenti sepenuhnya saat diam, tersembunyi, atau di luar viewport.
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
      prepareTransition: async () => null,
      returnFromTransition: () => {},
      setPaused: () => {},
      setReducedMotion: () => {},
      resize: () => {},
      dispose: () => {},
    };
  }

  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.88;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.setClearColor(0x0f1115, 0);

  const canvas = renderer.domElement;
  canvas.className = 'stage__canvas';
  canvas.setAttribute('aria-hidden', 'true');
  container.appendChild(canvas);

  const isMobileDevice = window.matchMedia('(max-width: 767px)').matches;
  const maxAniso = Math.min(renderer.capabilities.getMaxAnisotropy(), isMobileDevice ? 4 : 8);

  const scene = new THREE.Scene();
  const envTarget = createGalleryEnvironment(renderer);
  scene.environment = envTarget.texture;

  const camera = new THREE.PerspectiveCamera(27, 1, 0.5, 40);
  camera.position.set(0, 0.16, 6.7);
  camera.lookAt(0, -0.05, 0);

  // ─── CAHAYA STUDIO GELAP TERKONTROL (TEPIAN KERAMIK JELAS, TIDAK SILAU) ──
  const keyLight = new THREE.DirectionalLight(0xf3f6fc, 0.96);
  keyLight.position.set(-3.4, 6.0, 4.8);
  keyLight.castShadow = true;
  const shadowRes = isMobileDevice ? 512 : 1024;
  keyLight.shadow.mapSize.set(shadowRes, shadowRes);
  keyLight.shadow.camera.near = 1.5;
  keyLight.shadow.camera.far = 18;
  keyLight.shadow.camera.left = -3.2;
  keyLight.shadow.camera.right = 3.2;
  keyLight.shadow.camera.top = 3.2;
  keyLight.shadow.camera.bottom = -3.2;
  keyLight.shadow.bias = -0.0005;
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight(0xcbd5e8, 0.3);
  fillLight.position.set(5.4, 2.0, 3.8);
  scene.add(fillLight);

  const rimLight = new THREE.DirectionalLight(0xdce5f6, 0.38);
  rimLight.position.set(1.6, 4.4, -5.4);
  scene.add(rimLight);

  const hemiLight = new THREE.HemisphereLight(0xdde4f0, 0x161b25, 0.42);
  scene.add(hemiLight);

  // Bayangan lembut gelap di bawah kubus terbuka (menyatu tanpa batas kotak pada latar #0F1115)
  const shadowTex = createGalleryShadowTexture();
  const shadowMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    depthWrite: false,
    opacity: 0.9,
  });
  const floorShadow = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 5.2), shadowMat);
  floorShadow.rotation.x = -Math.PI / 2;
  floorShadow.position.set(0.14, FLOOR_Y, 0.06);
  scene.add(floorShadow);

  // ─── KUBUS KERAMIK TERBUKA (6 PANEL TERPISAH DENGAN CELAH SUDUT) ─────────
  const cubeRoot = new THREE.Group();
  scene.add(cubeRoot);

  const disposableTextures: THREE.Texture[] = [shadowTex];
  const disposableGeometries: THREE.BufferGeometry[] = [];
  const disposableMaterials: THREE.Material[] = [shadowMat];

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

  const ceramicMaps = createCeramicSurfaceMaps();
  trackTex(ceramicMaps.normalMap);
  trackTex(ceramicMaps.roughnessMap);

  // Material keramik matte abu-putih lembut untuk badan & tepi bevel panel di ruang gelap
  const ceramicBodyMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xd8dde5,
      metalness: 0.03,
      roughness: 0.78,
      roughnessMap: ceramicMaps.roughnessMap,
      normalMap: ceramicMaps.normalMap,
      normalScale: new THREE.Vector2(0.12, 0.12),
      envMapIntensity: 0.52,
    })
  );

  // Sisi belakang (bagian dalam rongga terbuka) gelap grafit agar celah antar sudut terlihat dalam dan bersih
  const ceramicBackMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x222834,
      metalness: 0.04,
      roughness: 0.92,
      envMapIntensity: 0.2,
    })
  );

  const panelGeo = trackGeo(createCeramicPanelGeometry());
  const artworkGeo = trackGeo(createPanelArtworkGeometry());
  const backPlateGeo = trackGeo(new THREE.PlaneGeometry(PANEL_SIZE - 0.04, PANEL_SIZE - 0.04));
  const hitPlaneGeo = trackGeo(new THREE.PlaneGeometry(PANEL_SIZE + 0.08, PANEL_SIZE + 0.08));
  const hitPlaneMat = trackMat(new THREE.MeshBasicMaterial({ visible: false }));

  const hitTargets: THREE.Mesh[] = [];
  const panelSlides = {} as Record<FaceId, THREE.Group>;
  const artworkMaterials = {} as Record<FaceId, THREE.MeshStandardMaterial>;
  const currentOffset = {} as Record<FaceId, number>;
  const targetOffset = {} as Record<FaceId, number>;

  for (const face of CUBE_FACES) {
    const orientGroup = new THREE.Group();
    orientGroup.rotation.set(...FACE_ROTATION[face.id]);
    cubeRoot.add(orientGroup);

    const slideGroup = new THREE.Group();
    const initialDist =
      face.id === options.initialFace ? PANEL_BASE_OFFSET + PANEL_ACTIVE_ADVANCE : PANEL_BASE_OFFSET;
    slideGroup.position.z = initialDist;
    orientGroup.add(slideGroup);

    panelSlides[face.id] = slideGroup;
    currentOffset[face.id] = initialDist;
    targetOffset[face.id] = initialDist;

    // Lempeng keramik matte tipis dengan tepian bevel kecil
    const slab = new THREE.Mesh(panelGeo, ceramicBodyMat);
    slab.castShadow = true;
    slab.receiveShadow = true;
    slideGroup.add(slab);

    // Lapisan dalam rongga berwarna abu terang teduh (terlihat lewat celah antar panel)
    const innerBack = new THREE.Mesh(backPlateGeo, ceramicBackMat);
    innerBack.position.z = -(PANEL_THICKNESS / 2 + 0.001);
    innerBack.rotation.y = Math.PI;
    innerBack.receiveShadow = true;
    slideGroup.add(innerBack);

    // Permukaan cetak karya: pertahankan warna asli aset sambil meredam silau putih ekstrem
    const artMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xebeef2,
        metalness: 0.0,
        roughness: 0.88,
        envMapIntensity: 0.18,
      })
    );
    artworkMaterials[face.id] = artMat;

    const artMesh = new THREE.Mesh(artworkGeo, artMat);
    artMesh.position.z = PANEL_THICKNESS / 2 + 0.0015;
    artMesh.receiveShadow = true;
    slideGroup.add(artMesh);

    // Bidang raycast untuk klik panel samping
    const hitPlane = new THREE.Mesh(hitPlaneGeo, hitPlaneMat);
    hitPlane.position.z = PANEL_THICKNESS / 2 + 0.01;
    hitPlane.userData.faceId = face.id;
    slideGroup.add(hitPlane);
    hitTargets.push(hitPlane);
  }

  // ─── TEKSTUR ASET ASLI 6 SISI ─────────────────────────────────────────────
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

  const archiveProjects = getArchiveProjects();

  // Tekstur awal segera (statis + tipografis) agar frame pertama tampil seketika
  replaceMap(artworkMaterials.front, createSchoolTourPanelTexture(null, maxAniso));
  replaceMap(artworkMaterials.right, createHyTrackPanelTexture(null, maxAniso));
  replaceMap(artworkMaterials.left, createSagaraPanelTexture(null, maxAniso));
  replaceMap(artworkMaterials.back, createArchivePanelTexture([null, null, null, null], maxAniso));
  replaceMap(artworkMaterials.top, createAboutPanelTexture(maxAniso));
  replaceMap(artworkMaterials.bottom, createContactPanelTexture(maxAniso));

  const loadAsyncAssets = async () => {
    const [smkImg, hyImg, sagaraImg, ...archiveImgs] = await Promise.all([
      loadImage(projects[0]?.image || ''),
      loadImage(projects[1]?.image || ''),
      loadImage(projects[2]?.image || ''),
      ...archiveProjects.slice(0, 4).map(p => loadImage(p.image || '')),
    ]);
    if (disposed) return;

    if (smkImg) replaceMap(artworkMaterials.front, createSchoolTourPanelTexture(smkImg, maxAniso));
    if (hyImg) replaceMap(artworkMaterials.right, createHyTrackPanelTexture(hyImg, maxAniso));
    if (sagaraImg) replaceMap(artworkMaterials.left, createSagaraPanelTexture(sagaraImg, maxAniso));
    if (archiveImgs.some(Boolean)) {
      replaceMap(artworkMaterials.back, createArchivePanelTexture(archiveImgs, maxAniso));
    }
    requestRender();
  };

  // ─── STATE ROTASI, PANEL MAJU, & TRANSISI KE STUDI KASUS ──────────────────
  type MotionMode = 'idle' | 'dragging' | 'inertia' | 'snapping' | 'transitioning';
  let mode: MotionMode = 'idle';
  let settledFace: FaceId = options.initialFace;
  let targetFace: FaceId = options.initialFace;
  let inTransition = false;
  let transitionResolver: ((rect: DOMRect | null) => void) | null = null;

  let animStartMs = 0;
  let animDurationMs = SNAP_DURATION_MS;
  const animFromQ = new THREE.Quaternion();
  const animToQ = new THREE.Quaternion();
  let animMidQ: THREE.Quaternion | null = null;
  let notifiedTarget = false;

  let velY = 0;
  let velX = 0;
  let inertiaElapsed = 0;

  // Mulai tenang di sisi awal tanpa putaran otomatis terus-menerus
  cubeRoot.quaternion.copy(FACE_TARGET[settledFace]);

  const setPanelTargetsForFace = (active: FaceId, pullout = false) => {
    for (const id of FACE_ORDER) {
      if (id === active) {
        targetOffset[id] = pullout
          ? PANEL_BASE_OFFSET + PANEL_PULLOUT_OFFSET
          : PANEL_BASE_OFFSET + PANEL_ACTIVE_ADVANCE;
      } else {
        targetOffset[id] = pullout ? PANEL_BASE_OFFSET - 0.04 : PANEL_BASE_OFFSET;
      }
    }
  };

  let rafId = 0;
  let lastFrameMs = 0;
  let dirty = true;

  const isActive = () => !disposed && !paused && !tabHidden && inViewport;

  const cornerCheck = new THREE.Vector3();
  const updateGroundingAndShadow = () => {
    let lowestY = Infinity;
    const extent = PANEL_BASE_OFFSET + PANEL_THICKNESS / 2 + 0.08;
    for (const sx of [-1, 1]) {
      for (const sy of [-1, 1]) {
        for (const sz of [-1, 1]) {
          cornerCheck.set(sx * extent, sy * extent, sz * extent).applyQuaternion(cubeRoot.quaternion);
          if (cornerCheck.y < lowestY) lowestY = cornerCheck.y;
        }
      }
    }
    const lift = lowestY < MIN_CORNER_CLEARANCE ? MIN_CORNER_CLEARANCE - lowestY : 0;
    cubeRoot.position.y = lift;

    const scaleBoost = 1 + lift * 0.25;
    floorShadow.scale.set(scaleBoost, scaleBoost, 1);
    shadowMat.opacity = Math.max(0.6, 0.95 - lift * 0.45);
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

  /** Proyeksikan 4 sudut permukaan karya panel aktif ke koordinat piksel viewport untuk FLIP studi kasus. */
  const projectActivePanelRect = (face: FaceId): DOMRect | null => {
    const slide = panelSlides[face];
    const canvasRect = canvas.getBoundingClientRect();
    if (!slide || canvasRect.width <= 0 || canvasRect.height <= 0) return null;

    cubeRoot.updateMatrixWorld(true);
    camera.updateMatrixWorld(true);

    const half = PANEL_SIZE / 2 - 0.022;
    const zFront = PANEL_THICKNESS / 2 + 0.002;
    const corners = [
      new THREE.Vector3(-half, -half, zFront),
      new THREE.Vector3(half, -half, zFront),
      new THREE.Vector3(half, half, zFront),
      new THREE.Vector3(-half, half, zFront),
    ];

    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;

    for (const c of corners) {
      c.applyMatrix4(slide.matrixWorld).project(camera);
      const sx = canvasRect.left + (c.x * 0.5 + 0.5) * canvasRect.width;
      const sy = canvasRect.top + (-c.y * 0.5 + 0.5) * canvasRect.height;
      if (sx < minX) minX = sx;
      if (sx > maxX) maxX = sx;
      if (sy < minY) minY = sy;
      if (sy > maxY) maxY = sy;
    }

    const w = maxX - minX;
    const h = maxY - minY;
    if (w <= 0 || h <= 0) return null;
    return new DOMRect(minX, minY, w, h);
  };

  const beginSnapTo = (nextFace: FaceId, immediate = false) => {
    inTransition = false;
    if (transitionResolver) {
      transitionResolver(null);
      transitionResolver = null;
    }
    targetFace = nextFace;
    setPanelTargetsForFace(nextFace, false);
    const goal = FACE_TARGET[nextFace];

    if (immediate || reducedMotion) {
      cubeRoot.quaternion.copy(goal);
      for (const id of FACE_ORDER) {
        currentOffset[id] = targetOffset[id];
        panelSlides[id].position.z = targetOffset[id];
      }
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
      animDurationMs = 640;
    } else {
      animMidQ = null;
      const angle = 2 * Math.acos(Math.min(1, dot));
      animDurationMs = Math.max(320, Math.min(560, 240 + (angle / Math.PI) * 340));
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

    // Interpolasi halus posisi maju/mundur setiap panel keramik
    let panelsMoving = false;
    const slideFactor = reducedMotion ? 1 : 1 - Math.exp(-13 * dt);
    for (const id of FACE_ORDER) {
      const diff = targetOffset[id] - currentOffset[id];
      if (Math.abs(diff) > 0.0004) {
        currentOffset[id] += diff * slideFactor;
        panelSlides[id].position.z = currentOffset[id];
        panelsMoving = true;
        dirty = true;
      } else if (currentOffset[id] !== targetOffset[id]) {
        currentOffset[id] = targetOffset[id];
        panelSlides[id].position.z = targetOffset[id];
        dirty = true;
      }
    }

    if (mode === 'inertia') {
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

      if (!notifiedTarget && t >= 0.88) {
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
    } else if (mode === 'transitioning') {
      const t = Math.min(1, (now - animStartMs) / animDurationMs);
      const eased = easeOutQuart(t);
      cubeRoot.quaternion.copy(animFromQ).slerp(animToQ, eased).normalize();
      dirty = true;

      if (t >= 1) {
        cubeRoot.quaternion.copy(animToQ);
        for (const id of FACE_ORDER) {
          currentOffset[id] = targetOffset[id];
          panelSlides[id].position.z = targetOffset[id];
        }
        mode = 'idle';
        renderNow();
        const rect = projectActivePanelRect(targetFace);
        const resolve = transitionResolver;
        transitionResolver = null;
        resolve?.(rect);
        return;
      }
    }

    if (dirty) {
      renderNow();
    }

    if (mode !== 'idle' || panelsMoving) {
      rafId = window.requestAnimationFrame(tick);
    }
  };

  // ─── INTERAKSI POINTER (DRAG, SWIPE HORIZONTAL, KLIK SISI SAMPING) ────────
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
    return (hits[0].object.userData.faceId as FaceId | undefined) ?? null;
  };

  const onPointerDown = (e: PointerEvent) => {
    if (paused || inTransition) return;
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

    // Tarik semua panel kembali rata saat kubus sedang diputar bebas
    for (const id of FACE_ORDER) targetOffset[id] = PANEL_BASE_OFFSET;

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
      // Pada layar sentuh, jaga swipe horizontal halus dan biarkan scroll vertikal tetap normal
      const pitchDelta = activePointerType === 'touch' ? dy * DRAG_SENSITIVITY * 0.45 : dy * DRAG_SENSITIVITY;

      const qY = new THREE.Quaternion().setFromAxisAngle(WORLD_Y, yawDelta);
      const qX = new THREE.Quaternion().setFromAxisAngle(WORLD_X, pitchDelta);
      cubeRoot.quaternion.premultiply(qY).premultiply(qX).normalize();

      velocitySamples.push({ vx: pitchDelta / dt, vy: yawDelta / dt, t: now });
      while (velocitySamples.length > 5) velocitySamples.shift();

      requestRender();
      return;
    }

    if (e.pointerType === 'mouse' && mode === 'idle' && !inTransition) {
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
      velY = Math.max(-7.0, Math.min(7.0, avgY * 0.62));
      velX = Math.max(-7.0, Math.min(7.0, avgX * 0.62));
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
    // Batasi resolusi render pada ponsel untuk performa & baterai
    const dpr = Math.min(window.devicePixelRatio || 1, isNarrow ? 1.5 : 2);

    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height, false);

    const aspect = width / height;
    camera.aspect = aspect;

    // Sisakan ruang agar siluet utuh saat kubus diputar maupun saat panel aktif maju
    const halfFovRad = THREE.MathUtils.degToRad(camera.fov / 2);
    const sinHalf = Math.sin(halfFovRad);
    const cubeBoundRadius = 1.66;
    const vDist = cubeBoundRadius / sinHalf;
    const hDist = cubeBoundRadius / (sinHalf * Math.min(aspect, 1));
    const baseDist = Math.max(vDist * 0.96, hDist * 1.08);

    camera.position.set(0, isNarrow ? 0.1 : 0.16, baseDist);
    camera.lookAt(0, isNarrow ? -0.02 : -0.05, 0);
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
    prepareTransition(face: FaceId) {
      if (disposed || reducedMotion || !isActive()) {
        return Promise.resolve(null);
      }
      if (transitionResolver) {
        transitionResolver(null);
        transitionResolver = null;
      }

      inTransition = true;
      targetFace = face;
      settledFace = face;
      setPanelTargetsForFace(face, true);

      animFromQ.copy(cubeRoot.quaternion).normalize();
      animToQ.copy(ensureSameHemisphere(animFromQ, FACE_ALIGN[face]));
      animMidQ = null;
      animStartMs = performance.now();
      animDurationMs = TRANSITION_DURATION_MS;
      mode = 'transitioning';
      scheduleLoop();

      return new Promise<DOMRect | null>(resolve => {
        transitionResolver = resolve;
      });
    },
    returnFromTransition(face: FaceId, immediate = false) {
      if (disposed) return;
      inTransition = false;
      beginSnapTo(face, immediate || reducedMotion);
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
      if (transitionResolver) {
        transitionResolver(null);
        transitionResolver = null;
      }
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
