import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import CertificatePreview from './components/CertificatePreview';
import CubeStage, { type CubeCommand } from './components/CubeStage';
import { AboutSheet, ArchiveSheet, ContactSheet, IndexSheet } from './components/StageSheets';
import { captureOrigin, DetailDialog, type OriginSnapshot } from './components/Work';
import { archive, identity, projects, slug, type Project } from './content';
import { useCovers } from './covers';
import { useCertRoute, useDetailRoute, type DetailOriginKind } from './detail';
import { faceForProject, getFaceMeta, stepFace, type FaceId } from './faces';
import { useReducedMotion } from './motion';
import {
  absUrl,
  certMeta,
  certPath,
  certSlug,
  getSiteUrl,
  HOME_META,
  projectMeta,
  projectPath,
  SITE_NAME,
} from './seo';

type ActiveSheet = 'index' | 'archive' | 'about' | 'contact' | null;

const ALL_WORKS = [...projects, ...archive];

function setMetaTag(attr: 'name' | 'property', key: string, value: string | null) {
  let el = document.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!value) {
    el?.remove();
    return;
  }
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.content = value;
}

export default function App() {
  const reduced = useReducedMotion();
  const srcs = useCovers(projects);
  const route = useDetailRoute();
  const certRoute = useCertRoute();

  const initialFace: FaceId = certRoute.active
    ? 'top'
    : route.detail
      ? route.fromFace ?? faceForProject(route.detail)
      : 'front';

  const [activeFace, setActiveFace] = useState<FaceId>(initialFace);
  const [command, setCommand] = useState<CubeCommand | null>(null);
  const [openSheet, setOpenSheet] = useState<ActiveSheet>(null);

  const intendedFaceRef = useRef<FaceId>(initialFace);
  const commandSeqRef = useRef(0);
  const detailOriginRef = useRef<OriginSnapshot | null>(null);
  const sheetTriggerRef = useRef<HTMLElement | null>(null);
  const indexBtnRef = useRef<HTMLButtonElement>(null);
  const ctaRef = useRef<HTMLElement | null>(null);
  const wasCertActive = useRef(certRoute.active);
  const certReturnSlugRef = useRef<string | null>(null);
  const prevSheetRef = useRef<ActiveSheet>(null);

  const jumpToFace = useCallback((nextFace: FaceId, immediate = false) => {
    intendedFaceRef.current = nextFace;
    commandSeqRef.current += 1;
    setCommand({ face: nextFace, seq: commandSeqRef.current, immediate });
  }, []);

  const stepBy = useCallback(
    (delta: 1 | -1) => {
      const next = stepFace(intendedFaceRef.current, delta);
      jumpToFace(next, false);
    },
    [jumpToFace]
  );

  const handleFaceSettled = useCallback((face: FaceId) => {
    intendedFaceRef.current = face;
    setActiveFace(face);
  }, []);

  // URL studi kasus langsung atau popstate: posisikan kubus pada sisi yang sesuai
  useEffect(() => {
    if (!route.detail) return;
    const targetFace = route.fromFace ?? faceForProject(route.detail);
    if (intendedFaceRef.current !== targetFace || activeFace !== targetFace) {
      setActiveFace(targetFace);
      jumpToFace(targetFace, true);
    }
  }, [route.detail, route.fromFace, activeFace, jumpToFace]);

  // Kembali dari preview sertifikat (/sertifikat/<slug>) memulihkan sisi Atas (Tentang) dan membuka panel Tentang
  useLayoutEffect(() => {
    if (wasCertActive.current && !certRoute.active) {
      setActiveFace('top');
      jumpToFace('top', true);
      setOpenSheet('about');
    }
    wasCertActive.current = certRoute.active;
  }, [certRoute.active, jumpToFace]);

  // Pulihkan fokus tautan sertifikat setelah kembali dari preview sertifikat
  useEffect(() => {
    if (certRoute.active || openSheet !== 'about' || !certReturnSlugRef.current) return;
    const slugToFocus = certReturnSlugRef.current;
    certReturnSlugRef.current = null;
    requestAnimationFrame(() => {
      document.querySelector<HTMLElement>(`a.trail__cert[data-cert="${slugToFocus}"]`)?.focus({ preventScroll: true });
    });
  }, [certRoute.active, openSheet]);

  // Pulihkan fokus ke pemicu saat menutup panel Indeks / Arsip / Tentang / Kontak
  useEffect(() => {
    const prev = prevSheetRef.current;
    prevSheetRef.current = openSheet;
    if (prev && !openSheet && !route.detail && !certRoute.active) {
      const target =
        sheetTriggerRef.current && sheetTriggerRef.current.isConnected
          ? sheetTriggerRef.current
          : prev === 'index'
            ? indexBtnRef.current
            : ctaRef.current;
      requestAnimationFrame(() => {
        target?.focus({ preventScroll: true });
      });
    }
  }, [openSheet, route.detail, certRoute.active]);

  // Sinkronkan title, meta description, canonical, dan Open Graph untuk halaman aktif
  useEffect(() => {
    const meta = certRoute.active
      ? certMeta(certRoute.item)
      : route.detail
        ? projectMeta(route.detail)
        : HOME_META;
    document.title = meta.title;
    setMetaTag('name', 'description', meta.description);

    const siteUrl = getSiteUrl();
    const path = certRoute.active
      ? certRoute.item
        ? certPath(certRoute.item.cert.href)
        : location.pathname
      : route.detail
        ? projectPath(route.detail)
        : '/';
    const canonicalHref = siteUrl ? `${siteUrl}${path}` : null;
    const imageHref = absUrl(siteUrl, meta.image);

    const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (canonicalHref) {
      if (canonical) canonical.href = canonicalHref;
      else {
        const link = document.createElement('link');
        link.rel = 'canonical';
        link.href = canonicalHref;
        document.head.appendChild(link);
      }
    } else if (canonical) {
      canonical.remove();
    }

    setMetaTag('property', 'og:type', meta.type);
    setMetaTag('property', 'og:locale', 'id_ID');
    setMetaTag('property', 'og:site_name', SITE_NAME);
    setMetaTag('property', 'og:title', meta.title);
    setMetaTag('property', 'og:description', meta.description);
    setMetaTag('property', 'og:url', canonicalHref);
    setMetaTag('property', 'og:image', imageHref);
    setMetaTag('property', 'og:image:alt', imageHref ? meta.imageAlt : null);
    setMetaTag('name', 'twitter:card', 'summary_large_image');
    setMetaTag('name', 'twitter:title', meta.title);
    setMetaTag('name', 'twitter:description', meta.description);
    setMetaTag('name', 'twitter:image', imageHref);
  }, [route.detail, certRoute.active, certRoute.item]);

  const openDetail = (targetProject: Project, origin: DetailOriginKind, trigger?: HTMLElement | null) => {
    const originFace: FaceId = origin === 'cube' ? activeFace : faceForProject(targetProject);
    detailOriginRef.current = captureOrigin(targetProject, trigger);
    setOpenSheet(null);
    if (originFace !== activeFace) {
      setActiveFace(originFace);
      jumpToFace(originFace, true);
    }
    route.open(slug(targetProject), originFace, origin);
  };

  const openDetailBySlug = (targetSlug: string, origin: DetailOriginKind, trigger?: HTMLElement | null) => {
    const target = ALL_WORKS.find(w => slug(w) === targetSlug);
    if (!target) return;
    openDetail(target, origin, trigger);
  };

  const openModalSheet = (sheet: Exclude<ActiveSheet, null>, trigger?: HTMLElement | null) => {
    sheetTriggerRef.current = trigger ?? (document.activeElement as HTMLElement | null);
    setOpenSheet(sheet);
  };

  const openCert = (href: string) => {
    certReturnSlugRef.current = certSlug(href);
    setOpenSheet(null);
    certRoute.open(href);
    window.scrollTo(0, 0);
  };

  const activeMeta = getFaceMeta(activeFace);
  const stagePaused = Boolean(openSheet || route.detail || certRoute.active);

  const detailBackLabel =
    route.fromOrigin === 'archive'
      ? 'Kembali ke arsip'
      : route.fromOrigin === 'about'
        ? 'Kembali ke tentang'
        : 'Kembali ke kubus';

  return (
    <>
      <a className="skip" href="#stage">
        Langsung ke panggung kubus
      </a>

      <div className="shell">
        <header className="stage-top">
          <a
            href="/"
            className="brand"
            onClick={e => {
              if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
              e.preventDefault();
              if (certRoute.active) certRoute.close();
              if (route.detail) route.close();
              setOpenSheet(null);
              jumpToFace('front', false);
            }}
          >
            <h1 className="brand__name">{identity.name}.</h1>
            <p className="brand__role">Frontend developer</p>
          </a>

          <button
            ref={indexBtnRef}
            type="button"
            className="index-btn"
            aria-haspopup="dialog"
            aria-expanded={openSheet === 'index'}
            onClick={e => openModalSheet('index', e.currentTarget)}
          >
            Indeks karya
          </button>
        </header>

        <main id="stage" tabIndex={-1} className="stage">
          {certRoute.active ? (
            <div className="cert-shell">
              <CertificatePreview item={certRoute.item} onBack={certRoute.close} />
            </div>
          ) : (
            <>
              <div className="stage__center">
                <CubeStage
                  activeFace={activeFace}
                  command={command}
                  paused={stagePaused}
                  reducedMotion={reduced}
                  onFaceSettled={handleFaceSettled}
                  onStepFace={stepBy}
                  onJumpFace={face => jumpToFace(face, false)}
                />
              </div>

              <section className="stage-hud" aria-label="Informasi dan navigasi sisi aktif">
                <div className="face-info" aria-live="polite" aria-atomic="true">
                  <h2 className="face-info__title">{activeMeta.title}</h2>
                  <p className="face-info__context">{activeMeta.context}</p>
                </div>

                <div className="stage-nav" role="group" aria-label="Kontrol rotasi enam sisi">
                  <button
                    type="button"
                    className="nav-arrow"
                    aria-label="Sisi sebelumnya"
                    onClick={() => stepBy(-1)}
                  >
                    <span aria-hidden="true">←</span>
                  </button>
                  <div className="stage-hint">
                    <span className="stage-hint__text">Geser untuk memutar</span>
                    <span className="stage-hint__count" aria-label={`Sisi ${activeMeta.order + 1} dari 6`}>
                      0{activeMeta.order + 1} / 06
                    </span>
                  </div>
                  <button
                    type="button"
                    className="nav-arrow"
                    aria-label="Sisi berikutnya"
                    onClick={() => stepBy(1)}
                  >
                    <span aria-hidden="true">→</span>
                  </button>
                </div>

                <div className="stage-cta">
                  {activeMeta.action.kind === 'project' ? (
                    <a
                      ref={el => {
                        ctaRef.current = el;
                      }}
                      href={activeMeta.action.href}
                      data-project-cta={activeMeta.action.slug}
                      className="pill-cta"
                      aria-label={activeMeta.ctaAriaLabel}
                      onClick={e => {
                        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                        e.preventDefault();
                        if (activeMeta.action.kind === 'project') {
                          openDetail(activeMeta.action.project, 'cube', e.currentTarget);
                        }
                      }}
                    >
                      <span>{activeMeta.ctaLabel}</span>
                      <span className="pill-cta__arrow" aria-hidden="true">
                        →
                      </span>
                    </a>
                  ) : (
                    <button
                      ref={el => {
                        ctaRef.current = el;
                      }}
                      type="button"
                      className="pill-cta"
                      aria-label={activeMeta.ctaAriaLabel}
                      onClick={e => {
                        if (activeMeta.action.kind === 'sheet') {
                          openModalSheet(activeMeta.action.sheet, e.currentTarget);
                        }
                      }}
                    >
                      <span>{activeMeta.ctaLabel}</span>
                      <span className="pill-cta__arrow" aria-hidden="true">
                        →
                      </span>
                    </button>
                  )}
                </div>
              </section>
            </>
          )}
        </main>
      </div>

      <IndexSheet
        open={openSheet === 'index'}
        activeFace={activeFace}
        onClose={() => setOpenSheet(null)}
        onSelectFace={face => {
          setOpenSheet(null);
          jumpToFace(face, false);
        }}
        onOpenProject={(project, trigger) => openDetail(project, 'index', trigger)}
        onOpenSection={sheet => {
          const targetFace: FaceId = sheet === 'archive' ? 'back' : sheet === 'about' ? 'top' : 'bottom';
          setActiveFace(targetFace);
          jumpToFace(targetFace, true);
          setOpenSheet(sheet);
        }}
      />

      <ArchiveSheet
        open={openSheet === 'archive'}
        onClose={() => setOpenSheet(null)}
        onOpenProject={(project, trigger) => openDetail(project, 'archive', trigger)}
      />

      <AboutSheet
        open={openSheet === 'about'}
        onClose={() => setOpenSheet(null)}
        onOpenProjectBySlug={(id, trigger) => openDetailBySlug(id, 'about', trigger)}
        onOpenCert={openCert}
      />

      <ContactSheet open={openSheet === 'contact'} onClose={() => setOpenSheet(null)} />

      {!certRoute.active && (
        <DetailDialog
          project={route.detail}
          src={route.detail ? route.detail.image || srcs?.[projects.indexOf(route.detail)] : undefined}
          reduced={reduced}
          originRef={detailOriginRef}
          backLabel={detailBackLabel}
          onClose={route.close}
        />
      )}
    </>
  );
}
