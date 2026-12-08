import { useEffect, useRef, useState } from 'react';
import type { CubeEngineHandle } from '../cube/cubeEngine';
import { getFaceMeta, type FaceId } from '../faces';
import CubePoster from './CubePoster';

export interface CubeCommand {
  face: FaceId;
  seq: number;
  immediate?: boolean;
}

interface CubeStageProps {
  activeFace: FaceId;
  command: CubeCommand | null;
  paused: boolean;
  reducedMotion: boolean;
  onFaceSettled: (face: FaceId) => void;
  onStepFace: (delta: 1 | -1) => void;
  onJumpFace: (face: FaceId) => void;
}

/**
 * Panggung kubus 3D satu canvas dengan lazy-load Three.js, poster awal sepadan,
 * kontrol keyboard terfokus di luar canvas, dan fallback HTML bila WebGL gagal.
 */
export default function CubeStage({
  activeFace,
  command,
  paused,
  reducedMotion,
  onFaceSettled,
  onStepFace,
  onJumpFace,
}: CubeStageProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<CubeEngineHandle | null>(null);
  const settledCbRef = useRef(onFaceSettled);
  settledCbRef.current = onFaceSettled;

  const initialFaceRef = useRef(activeFace);
  const reducedRef = useRef(reducedMotion);
  reducedRef.current = reducedMotion;

  const [webglReady, setWebglReady] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);

  // Muat modul Three.js secara lazy dan inisialisasi satu canvas WebGL
  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let cancelled = false;
    let handle: CubeEngineHandle | null = null;

    // Deteksi cepat dukungan WebGL sebelum mengunduh & membangun scene
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2') || probe.getContext('webgl');
    if (!gl) {
      setWebglFailed(true);
      return;
    }

    void import('../cube/cubeEngine')
      .then(({ createArchiveCube }) => {
        if (cancelled || !hostRef.current) return;
        handle = createArchiveCube(hostRef.current, {
          initialFace: initialFaceRef.current,
          reducedMotion: reducedRef.current,
          onFaceSettled: face => settledCbRef.current(face),
          onFirstRender: () => {
            if (!cancelled) setWebglReady(true);
          },
          onError: () => {
            if (!cancelled) {
              setWebglFailed(true);
              setWebglReady(false);
            }
          },
        });
        engineRef.current = handle;
      })
      .catch(() => {
        if (!cancelled) setWebglFailed(true);
      });

    return () => {
      cancelled = true;
      handle?.dispose();
      engineRef.current = null;
    };
  }, []);

  // Sinkronkan status jeda saat modal/panel terbuka
  useEffect(() => {
    engineRef.current?.setPaused(paused);
  }, [paused]);

  // Sinkronkan prefers-reduced-motion secara dinamis
  useEffect(() => {
    engineRef.current?.setReducedMotion(reducedMotion);
  }, [reducedMotion]);

  // Jalankan perintah putar terprogram (tombol arah, keyboard, Indeks karya, tombol Back)
  useEffect(() => {
    if (!command) return;
    if (webglFailed) {
      settledCbRef.current(command.face);
      return;
    }
    engineRef.current?.setFace(command.face, Boolean(command.immediate));
  }, [command, webglFailed]);

  const activeMeta = getFaceMeta(activeFace);

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      onStepFace(1);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      onStepFace(-1);
    } else if (e.key === 'Home') {
      e.preventDefault();
      onJumpFace('front');
    } else if (e.key === 'End') {
      e.preventDefault();
      onJumpFace('bottom');
    }
  };

  return (
    <div
      className="stage__viewport"
      role="region"
      aria-roledescription="kubus 3D interaktif"
      aria-label={`Arsip Enam Sisi — sisi aktif ${activeMeta.title} (${activeMeta.order + 1} dari 6). Gunakan tombol panah untuk berpindah sisi.`}
      tabIndex={0}
      onKeyDown={onKeyDown}
      data-active-face={activeFace}
      data-webgl-ready={webglReady || undefined}
      data-webgl-fallback={webglFailed || undefined}
    >
      <div ref={hostRef} className="stage__canvas-host" />
      <CubePoster face={activeFace} hidden={webglReady && !webglFailed} fallbackMode={webglFailed} />
    </div>
  );
}
