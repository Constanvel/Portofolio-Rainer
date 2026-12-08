import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import type { CubeEngineHandle } from '../cube/cubeEngine';
import { getFaceMeta, type FaceId } from '../faces';
import CubePoster from './CubePoster';

export interface CubeCommand {
  face: FaceId;
  seq: number;
  immediate?: boolean;
}

export interface CubeStageHandle {
  prepareTransition: (face: FaceId) => Promise<DOMRect | null>;
  returnFromTransition: (face: FaceId, immediate?: boolean) => void;
  isWebGLReady: () => boolean;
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
 * Panggung kubus keramik terbuka satu canvas dengan lazy-load Three.js,
 * pratinjau cepat seketika, transisi panel ke studi kasus, dan fallback HTML tanpa WebGL.
 */
const CubeStage = forwardRef<CubeStageHandle, CubeStageProps>(function CubeStage(
  { activeFace, command, paused, reducedMotion, onFaceSettled, onStepFace, onJumpFace },
  ref
) {
  const hostRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<CubeEngineHandle | null>(null);
  const settledCbRef = useRef(onFaceSettled);
  settledCbRef.current = onFaceSettled;

  const initialFaceRef = useRef(activeFace);
  const reducedRef = useRef(reducedMotion);
  reducedRef.current = reducedMotion;

  const [webglReady, setWebglReady] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);
  const webglReadyRef = useRef(false);
  webglReadyRef.current = webglReady && !webglFailed;

  useImperativeHandle(
    ref,
    () => ({
      async prepareTransition(face: FaceId) {
        if (!webglReadyRef.current || !engineRef.current) return null;
        return engineRef.current.prepareTransition(face);
      },
      returnFromTransition(face: FaceId, immediate = false) {
        engineRef.current?.returnFromTransition(face, immediate);
      },
      isWebGLReady() {
        return webglReadyRef.current;
      },
    }),
    []
  );

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let cancelled = false;
    let handle: CubeEngineHandle | null = null;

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

  useEffect(() => {
    engineRef.current?.setPaused(paused);
  }, [paused]);

  useEffect(() => {
    engineRef.current?.setReducedMotion(reducedMotion);
  }, [reducedMotion]);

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
      aria-label={`Galeri Spasial Rainer — sisi aktif ${activeMeta.title} (${activeMeta.order + 1} dari 6). Gunakan tombol panah untuk memutar kubus.`}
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
});

export default CubeStage;
