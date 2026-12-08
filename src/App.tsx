import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { HugeiconsIcon } from '@hugeicons/react';
import {
  GithubIcon,
  Home01Icon,
  Layers01Icon,
  Mail01Icon,
  PanelLeftIcon,
  User02Icon,
} from '@hugeicons/core-free-icons';
import CertificatePreview from './components/CertificatePreview';
import ContactIcon from './components/ContactIcon';
import ExternalIcon from './components/ExternalIcon';
import TechIcon, { type TechIconId } from './components/TechIcon';
import HelixRibbonHero, { type HelixProject } from '@/components/ui/helix-ribbon-hero';
import { GradientWave } from '@/components/ui/gradient-wave';
import { ArcGallery, type ArcGalleryHandle, type ArcItem } from '@/components/ui/arc-gallery';
import { StackScrollShowcase, type StackItem } from '@/components/ui/text-scroll-animation';
import { SqueezeCarousel, type SqueezeSlide } from '@/components/ui/carousel-squeeze';
import {
  GlassSidebar,
  GlassSidebarFooter,
  GlassSidebarGroup,
  GlassSidebarHeader,
  GlassSidebarItem,
  GlassSidebarToggle,
} from '@/components/ui/glass-sidebar';
import { LiquidGlass } from '@/components/ui/glass-sidebar-utils/liquid-glass';
import { cn } from '@/lib/utils';
import { captureOrigin, DetailDialog, type OriginSnapshot } from './components/Work';
import {
  achievements,
  archive,
  contacts,
  identity,
  isValidLink,
  learning,
  projects,
  skills,
  slug,
  type Learning,
  type Project,
} from './content';
import { useCovers } from './covers';
import { useCertRoute, useDetailRoute } from './detail';
import { useAnchorLinks, useMediaQuery, useReducedMotion } from './motion';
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

type SectionId = 'beranda' | 'karya' | 'tentang' | 'kontak';

const ALL_WORKS = [...projects, ...archive];

function toSqueezeSlides(
  items: Learning[],
  category: string,
  tone: 'light' | 'blue',
  onOpenCert: (href: string) => void
): SqueezeSlide[] {
  const bg =
    tone === 'blue'
      ? 'linear-gradient(135deg, #f7f9fc 0%, #edf2f7 55%, #dbeafe 100%)'
      : 'linear-gradient(135deg, #ffffff 0%, #f7f9fc 62%, #e0f2fe 100%)';

  return items.map(item => {
    const cert = item.cert;
    const isWebp = Boolean(cert && !cert.href.toLowerCase().endsWith('.pdf'));

    return {
      id: `${category}-${item.title}`,
      meta: `${item.date} · ${item.org}`,
      title: `${item.title}.`,
      description: item.concrete,
      ...(isWebp && cert
        ? {
            image: cert.href,
            imageAlt: `Sertifikat ${item.title} (${item.org}, ${item.date})`,
            overlay: (
              <span className="rounded-full border border-(--glass-border) bg-(--glass-elevated) px-3 py-1 text-[11px] font-medium text-(--text) shadow-sm backdrop-blur-md">
                {item.date} · Sertifikat
              </span>
            ),
          }
        : {
            background: bg,
            content: (
              <>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold tracking-[0.08em] uppercase text-(--accent-active)">
                    {category} · {item.date}
                  </span>
                  {cert && (
                    <span className="rounded-full bg-(--ambient-blue) px-2.5 py-0.5 text-[10px] font-semibold tracking-[0.06em] uppercase text-(--interactive)">
                      Dokumen PDF
                    </span>
                  )}
                </div>
                <div className="mt-auto grid gap-1.5">
                  <span className="text-[12.5px] font-medium text-(--text-secondary)">{item.org}</span>
                  <span className="text-[clamp(1.05rem,2vw,1.35rem)] leading-[1.2] font-semibold tracking-[-0.02em] text-(--text)">
                    {item.title}
                  </span>
                </div>
              </>
            ),
          }),
      ...(cert
        ? {
            action: 'Lihat sertifikat',
            actionCertSlug: certSlug(cert.href),
            href: certPath(cert.href),
            onAction: e => {
              if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
              e.preventDefault();
              onOpenCert(cert.href);
            },
          }
        : {}),
    };
  });
}

const HELIX_PROJECTS: HelixProject[] = [
  { src: '/works/smk-school-tour.webp', title: 'School Tour — SMK Telkom', slug: 'smk-telkom-purwokerto' },
  { src: '/works/hytrack-antrean.webp', title: 'HyTrack', slug: 'hytrack' },
  { src: '/works/sagara.webp', title: 'SAGARA Rumah Sunat', slug: 'sagara' },
  { src: '/works/smk-beranda.webp', title: 'SMK Telkom Beranda', slug: 'smk-telkom-purwokerto' },
  { src: '/experiments/artvault.webp', title: 'Artvault', slug: 'artvault' },
  { src: '/experiments/ai-text-summarizer.webp', title: 'AI Text Summarizer', slug: 'ai-text-summarizer' },
  { src: '/experiments/uang-jajan-tracker.webp', title: 'Uang Jajan Tracker', slug: 'uang-jajan-tracker' },
  { src: '/works/smk-school-tour-mobile.webp', title: 'School Tour Mobile', slug: 'smk-telkom-purwokerto' },
  { src: '/works/hytrack-antrean-mobile.webp', title: 'HyTrack Mobile', slug: 'hytrack' },
  { src: '/works/sagara-mobile.webp', title: 'SAGARA Mobile', slug: 'sagara' },
  { src: '/works/smk-school-tour.webp', title: 'School Tour', slug: 'smk-telkom-purwokerto' },
  { src: '/works/hytrack-antrean.webp', title: 'HyTrack Tiket', slug: 'hytrack' },
];

const STACK_DETAILS: Record<
  TechIconId,
  { description: string; works?: { label: string; slug: string }[] }
> = {
  react: {
    description:
      'Membangun antarmuka interaktif, peta kampus School Tour, dan layar tiket pasien rawat jalan.',
    works: [
      { label: 'SMK Telkom', slug: 'smk-telkom-purwokerto' },
      { label: 'HyTrack', slug: 'hytrack' },
    ],
  },
  nextjs: {
    description:
      'Routing halaman, katalog layanan, dan aplikasi web penuh dari desain Figma ke produksi.',
    works: [
      { label: 'SAGARA', slug: 'sagara' },
      { label: 'Lensa', slug: 'lensa' },
    ],
  },
  vite: {
    description:
      'Build cepat dan prerender statis untuk situs SMK Telkom Purwokerto serta portofolio ini.',
    works: [{ label: 'SMK Telkom', slug: 'smk-telkom-purwokerto' }],
  },
  tailwind: {
    description:
      'Styling responsif berbasis utilitas untuk tata letak lintas desktop dan ponsel.',
    works: [
      { label: 'SAGARA', slug: 'sagara' },
      { label: 'Lensa', slug: 'lensa' },
    ],
  },
  typescript: {
    description:
      'Pengetikan statis untuk alur pasien Laravel + Inertia, katalog layanan, dan state UI.',
    works: [
      { label: 'HyTrack', slug: 'hytrack' },
      { label: 'SAGARA', slug: 'sagara' },
      { label: 'Lensa', slug: 'lensa' },
    ],
  },
  javascript: {
    description:
      'Interaksi Pointer Events untuk panning peta, navigasi keyboard, dan skrip pengujian browser.',
    works: [{ label: 'SMK Telkom', slug: 'smk-telkom-purwokerto' }],
  },
  supabase: {
    description:
      'Autentikasi akun, skema data, dan penyimpanan backend untuk proyek web dan CMS.',
    works: [
      { label: 'SMK Telkom', slug: 'smk-telkom-purwokerto' },
      { label: 'Lensa', slug: 'lensa' },
    ],
  },
  postgresql: {
    description:
      'Basis data relasional di belakang Supabase untuk data konten, akun, dan entitas karya.',
    works: [
      { label: 'SMK Telkom', slug: 'smk-telkom-purwokerto' },
      { label: 'Lensa', slug: 'lensa' },
    ],
  },
  'llm-apis': {
    description:
      'Asisten tanya jawab (STELA), pemilih jurusan (NextTel), cadangan penyedia, pembatas biaya, dan Groq API.',
    works: [
      { label: 'SMK Telkom', slug: 'smk-telkom-purwokerto' },
      { label: 'AI Text Summarizer', slug: 'ai-text-summarizer' },
    ],
  },
  figma: {
    description:
      'Translasi desain peta, pin, komponen UI, dan tipografi dari Figma tim Flexbox ke kode.',
    works: [
      { label: 'SMK Telkom', slug: 'smk-telkom-purwokerto' },
      { label: 'SAGARA', slug: 'sagara' },
    ],
  },
  git: {
    description:
      'Kolaborasi repo tim Flexbox (820/1.043 commit di SMK Telkom, 117/138 di HyTrack, 67/69 di SAGARA).',
    works: [
      { label: 'SMK Telkom', slug: 'smk-telkom-purwokerto' },
      { label: 'HyTrack', slug: 'hytrack' },
      { label: 'SAGARA', slug: 'sagara' },
    ],
  },
  nodejs: {
    description:
      'Tooling build, skrip uji browser lintas viewport (320–1920 px), dan QA Playwright.',
    works: [
      { label: 'SMK Telkom', slug: 'smk-telkom-purwokerto' },
      { label: 'SAGARA', slug: 'sagara' },
    ],
  },
  'react-router': { description: 'Routing aplikasi web berbasis React.' },
  html: { description: 'Struktur dokumen semantik dan aksesibilitas web.' },
  css: { description: 'Tata letak responsif dan animasi antarmuka.' },
  sql: { description: 'Kueri dan perancangan skema data relasional.' },
  eslint: { description: 'Pemeriksaan konsistensi dan kualitas kode.' },
};

const STACK_ITEMS: StackItem[] = skills.flatMap(group =>
  group.items.map(item => ({
    id: item.id,
    label: item.label,
    category: group.area,
    description: STACK_DETAILS[item.id]?.description || group.tools || group.area,
    icon: <TechIcon id={item.id} />,
    works: STACK_DETAILS[item.id]?.works ?? group.works.map(w => ({ label: w.label, slug: w.slug })),
  }))
);

const ARC_ITEMS: ArcItem[] = [
  {
    image: '/works/smk-school-tour.webp',
    title: 'School Tour — SMK Telkom',
    caption: 'Peta kampus interaktif dengan 12 hotspot gedung, kontrol geser, dan navigasi keyboard.',
    href: '/karya/smk-telkom-purwokerto',
    slug: 'smk-telkom-purwokerto',
  },
  {
    image: '/works/hytrack-antrean.webp',
    title: 'HyTrack',
    caption: 'Tiket antrean pasien rawat jalan dengan peringatan batas berangkat dan QR check-in.',
    href: '/karya/hytrack',
    slug: 'hytrack',
  },
  {
    image: '/works/sagara.webp',
    title: 'SAGARA Rumah Sunat',
    caption: 'Katalog layanan dan paket khitan modern yang langsung terhubung ke konsultasi WhatsApp.',
    href: '/karya/sagara',
    slug: 'sagara',
  },
  {
    image: '/works/smk-beranda.webp',
    title: 'Beranda SMK Telkom',
    caption: 'Antarmuka situs resmi SMK Telkom Purwokerto bersama tim Flexbox (820 dari 1.043 commit).',
    href: '/karya/smk-telkom-purwokerto',
    slug: 'smk-telkom-purwokerto',
  },
  {
    image: '/experiments/artvault.webp',
    title: 'Artvault',
    caption: 'Komunitas perupa untuk unggah karya, penemuan, komisi, dan lomba seni.',
    href: '/karya/artvault',
    slug: 'artvault',
  },
  {
    image: '/experiments/ai-text-summarizer.webp',
    title: 'AI Text Summarizer',
    caption: 'Peringkas teks panjang berbasis Groq API dengan pilihan singkat, sedang, atau panjang.',
    href: '/karya/ai-text-summarizer',
    slug: 'ai-text-summarizer',
  },
];

function ArrowIcon({ direction = 'right' }: { direction?: 'right' | 'down' }) {
  return (
    <svg
      className={`btn__arrow${direction === 'down' ? ' btn__arrow--down' : ''}`}
      width="14"
      height="14"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
    >
      {direction === 'down' ? (
        <path
          d="M8 3.25v9.5m0 0-3.75-3.75M8 12.75l3.75-3.75"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ) : (
        <path
          d="M3.25 8h9.5m0 0L9 4.25M12.75 8 9 11.75"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
    </svg>
  );
}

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
  const isMobile = useMediaQuery('(max-width: 959px)');
  useAnchorLinks(reduced);
  const srcs = useCovers(projects);
  const route = useDetailRoute();
  const certRoute = useCertRoute();

  const [activeSection, setActiveSection] = useState<SectionId>('beranda');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const detailOriginRef = useRef<OriginSnapshot | null>(null);
  const arcRef = useRef<ArcGalleryHandle | null>(null);
  const certReturnRef = useRef<{ scrollY: number; slug: string } | null>(null);
  const restoreCertRef = useRef(false);
  const wasCertActive = useRef(certRoute.active);

  // Tutup drawer mobile saat beralih ke desktop atau saat tombol Escape ditekan
  useEffect(() => {
    if (!isMobile) setMobileNavOpen(false);
  }, [isMobile]);

  useEffect(() => {
    if (!mobileNavOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileNavOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileNavOpen]);

  // Sinkronkan indikator aktif sidebar berdasarkan posisi scroll (Beranda -> Karya -> Tentang -> Kontak)
  useEffect(() => {
    if (certRoute.active) return;

    const updateActive = () => {
      const marker = window.innerHeight * 0.35;
      const nearBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 48;
      if (nearBottom) {
        setActiveSection('kontak');
        return;
      }

      const karyaEl = document.getElementById('karya');
      const tentangEl = document.getElementById('tentang');
      const kontakEl = document.getElementById('kontak');

      if (kontakEl && kontakEl.getBoundingClientRect().top <= marker) {
        setActiveSection('kontak');
      } else if (tentangEl && tentangEl.getBoundingClientRect().top <= marker) {
        setActiveSection('tentang');
      } else if (karyaEl && karyaEl.getBoundingClientRect().top <= marker) {
        setActiveSection('karya');
      } else {
        setActiveSection('beranda');
      }
    };

    updateActive();
    window.addEventListener('scroll', updateActive, { passive: true });
    window.addEventListener('resize', updateActive, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateActive);
      window.removeEventListener('resize', updateActive);
    };
  }, [certRoute.active]);

  // Pulihkan posisi scroll dan fokus tautan sertifikat saat kembali dari preview sertifikat
  useLayoutEffect(() => {
    if (wasCertActive.current && !certRoute.active) {
      restoreCertRef.current = true;
    }
    wasCertActive.current = certRoute.active;
  }, [certRoute.active]);

  useLayoutEffect(() => {
    if (certRoute.active || !restoreCertRef.current) return;
    restoreCertRef.current = false;
    const saved = certReturnRef.current;
    certReturnRef.current = null;
    if (!saved) return;
    const restore = () => {
      window.scrollTo(0, saved.scrollY);
      document.querySelector<HTMLElement>(`[data-cert="${saved.slug}"]`)?.focus({ preventScroll: true });
    };
    restore();
    requestAnimationFrame(restore);
  }, [certRoute.active]);

  // Sinkronkan title, meta description, canonical, dan Open Graph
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

  const openDetail = (targetProject: Project, trigger?: HTMLElement | null) => {
    detailOriginRef.current = captureOrigin(targetProject, trigger);
    route.open(slug(targetProject));
  };

  const openDetailBySlug = (targetSlug: string, trigger?: HTMLElement | null) => {
    const target = ALL_WORKS.find(w => slug(w) === targetSlug);
    if (!target) return;
    openDetail(target, trigger);
  };

  const openCert = (href: string) => {
    certReturnRef.current = { scrollY: window.scrollY, slug: certSlug(href) };
    certRoute.open(href);
    window.scrollTo(0, 0);
  };

  const navigateToSection = (id: SectionId) => {
    setMobileNavOpen(false);
    certReturnRef.current = null;
    if (certRoute.active) certRoute.close();
    if (route.detail) route.close();

    const scrollToTarget = () => {
      if (id === 'beranda') {
        window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
        history.replaceState(null, '', '/');
        return;
      }
      const target = document.getElementById(id);
      if (target) {
        target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
        target.focus({ preventScroll: true });
        history.replaceState(null, '', `/#${id}`);
      }
    };

    if (certRoute.active || route.detail) {
      requestAnimationFrame(scrollToTarget);
    } else {
      scrollToTarget();
    }
  };

  const verifiedLinks = contacts.filter(c => c.value && isValidLink(c.href));
  const email = verifiedLinks.find(c => c.href.startsWith('mailto:'));
  const github = verifiedLinks.find(c => c.href.includes('github.com'));
  const external = (href: string) => (href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {});

  const effectiveCollapsed = isMobile ? false : sidebarCollapsed;

  return (
    <>
      <a className="skip" href="#konten">
        Langsung ke konten
      </a>

      {/* Tombol pembuka sidebar tunggal pada layar ponsel/tablet */}
      {!mobileNavOpen && (
        <LiquidGlass asChild variant="frosted" className="sidebar-mobile-trigger">
          <button
            type="button"
            aria-label="Buka navigasi portofolio"
            aria-expanded={mobileNavOpen}
            onClick={() => setMobileNavOpen(true)}
          >
            <HugeiconsIcon icon={PanelLeftIcon} size={18} />
          </button>
        </LiquidGlass>
      )}

      {mobileNavOpen && (
        <button
          type="button"
          className="sidebar-backdrop"
          aria-label="Tutup navigasi"
          onClick={() => setMobileNavOpen(false)}
        />
      )}

      {/* Satu-satunya sidebar navigasi portofolio (GlassSidebar) */}
      <div className={cn('sidebar-dock', mobileNavOpen && 'sidebar-dock--open')}>
        <GlassSidebar
          aria-label="Navigasi portofolio"
          collapsed={effectiveCollapsed}
          onCollapsedChange={next => {
            if (isMobile) setMobileNavOpen(false);
            else setSidebarCollapsed(next);
          }}
        >
          <GlassSidebarHeader>
            <GlassSidebarToggle />
            {!effectiveCollapsed && (
              <div className="sidebar-brand">
                <span className="sidebar-brand__name">{identity.name}</span>
                <span className="sidebar-brand__role">Frontend Dev</span>
              </div>
            )}
          </GlassSidebarHeader>

          <GlassSidebarGroup label="Navigasi">
            <GlassSidebarItem
              type="button"
              icon={<HugeiconsIcon icon={Home01Icon} />}
              active={!certRoute.active && !route.detail && activeSection === 'beranda'}
              onClick={() => navigateToSection('beranda')}
            >
              Beranda
            </GlassSidebarItem>
            <GlassSidebarItem
              type="button"
              icon={<HugeiconsIcon icon={Layers01Icon} />}
              badge={ALL_WORKS.length}
              active={!certRoute.active && (Boolean(route.detail) || activeSection === 'karya')}
              onClick={() => navigateToSection('karya')}
            >
              Karya
            </GlassSidebarItem>
            <GlassSidebarItem
              type="button"
              icon={<HugeiconsIcon icon={User02Icon} />}
              active={certRoute.active || (!route.detail && activeSection === 'tentang')}
              onClick={() => navigateToSection('tentang')}
            >
              Tentang
            </GlassSidebarItem>
            <GlassSidebarItem
              type="button"
              icon={<HugeiconsIcon icon={Mail01Icon} />}
              active={!certRoute.active && !route.detail && activeSection === 'kontak'}
              onClick={() => navigateToSection('kontak')}
            >
              Kontak
            </GlassSidebarItem>
          </GlassSidebarGroup>

          <GlassSidebarFooter>
            {github && (
              <GlassSidebarItem
                asChild
                icon={<HugeiconsIcon icon={GithubIcon} />}
                title={effectiveCollapsed ? 'GitHub' : undefined}
              >
                <a href={github.href} {...external(github.href)}>
                  <span className={cn('flex-1 truncate', effectiveCollapsed && 'hidden')}>GitHub</span>
                </a>
              </GlassSidebarItem>
            )}
            {email && (
              <GlassSidebarItem
                asChild
                icon={<HugeiconsIcon icon={Mail01Icon} />}
                title={effectiveCollapsed ? 'Kirim email' : undefined}
              >
                <a href={email.href}>
                  <span className={cn('flex-1 truncate', effectiveCollapsed && 'hidden')}>Kirim email</span>
                </a>
              </GlassSidebarItem>
            )}
          </GlassSidebarFooter>
        </GlassSidebar>
      </div>

      <div className={cn('app-shell', sidebarCollapsed && 'app-shell--collapsed')}>
        {!certRoute.active && (
          <HelixRibbonHero
            className="rainer-helix"
            height="100svh"
            screens={2}
            showNav={false}
            showClosingGrid={false}
            headlineStyle="clean"
            greeting="Constantine Rainer"
            name="Simanjuntak"
            portrait={null}
            projects={HELIX_PROJECTS}
            brand={identity.name}
            count={`Frontend Developer · ${ALL_WORKS.length} Karya`}
            bio="Siswa PPLG & Frontend Developer — membangun School Tour SMK Telkom Purwokerto, HyTrack, dan SAGARA."
            scrollHint="Gulir untuk lihat karya ↓"
            background="#ffffff"
            foreground="#101828"
            heroForeground="#101828"
            backdrop={<GradientWave isPlaying={!reduced} className="scale-[1.16]" />}
            bottomFade
            fontHref={null}
          />
        )}

        <main id="konten" tabIndex={-1} className="page app-shell__body">
        {certRoute.active ? (
          <div className="container cert-shell">
            <CertificatePreview item={certRoute.item} onBack={certRoute.close} />
          </div>
        ) : (
          <>
            {/* Karya pilihan — galeri lengkung WebGL penuh lebar */}
            <section id="karya" tabIndex={-1} className="works works--arc" aria-labelledby="karya-title">
              <ArcGallery
                ref={arcRef}
                items={ARC_ITEMS}
                curve={1}
                split={1}
                parallax={1}
                ratio={1.48}
                wheelMode="horizontal"
                accent="#101828"
                ink="#526174"
                titleWeight={600}
                captionWeight={400}
                stageClassName="h-[min(86svh,760px)] min-h-[540px]"
                cursor={
                  <LiquidGlass
                    variant="frosted"
                    tint="var(--glass-elevated)"
                    className="flex h-16 w-16 items-center justify-center rounded-full text-[12px] font-semibold text-(--text)"
                  >
                    Buka
                  </LiquidGlass>
                }
                onSelectItem={(item, _index, el) => {
                  if (item.slug) openDetailBySlug(item.slug, el);
                }}
              >
                <div className="arc-head">
                  <div className="container arc-head__inner">
                    <div className="arc-head__copy">
                      <p className="eyebrow">Karya pilihan</p>
                      <h2 id="karya-title" className="section__title">
                        Studi kasus utama.{' '}
                        <span className="arc-head__hint">Seret atau geser untuk menjelajah.</span>
                      </h2>
                    </div>
                    <div className="arc-head__controls">
                      <button
                        type="button"
                        className="btn btn--glass arc-ctrl"
                        aria-label="Karya sebelumnya"
                        onClick={() => arcRef.current?.step(-1)}
                      >
                        <span aria-hidden="true">←</span>
                      </button>
                      <button
                        type="button"
                        className="btn btn--glass arc-ctrl"
                        aria-label="Karya berikutnya"
                        onClick={() => arcRef.current?.step(1)}
                      >
                        <span aria-hidden="true">→</span>
                      </button>
                    </div>
                  </div>
                </div>
              </ArcGallery>
            </section>

            <div className="container">
            {/* Tentang singkat dengan data pengalaman, keahlian, dan sertifikat terverifikasi */}
            <section id="tentang" tabIndex={-1} className="section about" aria-labelledby="tentang-title">
              <header className="section__head">
                <p className="eyebrow">Tentang</p>
                <h2 id="tentang-title" className="section__title">
                  “{identity.quote}”
                </h2>
              </header>

              <div className="about__lead">
                <p className="about__role">
                  {identity.fullName} · {identity.role}
                </p>
                <p className="about__text">{identity.about}</p>
              </div>

              <div className="skills">
                <StackScrollShowcase
                  heading="Teknologi & Penerapan"
                  hint="Arahkan kursor ke ikon untuk melihat penjelasan & karya terkait."
                  items={STACK_ITEMS}
                  onSelectWork={(workSlug, trigger) => openDetailBySlug(workSlug, trigger)}
                />
              </div>

              <div className="about__trails">
                <section aria-labelledby="trail-title">
                  <SqueezeCarousel
                    slides={toSqueezeSlides(learning, 'Jejak belajar', 'light', openCert)}
                    defaultIndex={1}
                    label="Jejak belajar"
                    height="clamp(190px, 24cqi, 270px)"
                    header={
                      <h3 id="trail-title" className="eyebrow">
                        Jejak belajar
                      </h3>
                    }
                  />
                </section>

                <section aria-labelledby="achievements-title">
                  <SqueezeCarousel
                    slides={toSqueezeSlides(achievements, 'Pencapaian', 'blue', openCert)}
                    defaultIndex={2}
                    label="Pencapaian"
                    height="clamp(190px, 24cqi, 270px)"
                    header={
                      <h3 id="achievements-title" className="eyebrow">
                        Pencapaian
                      </h3>
                    }
                  />
                </section>
              </div>
            </section>

            {/* Kontak dengan tautan publik terverifikasi */}
            <section id="kontak" tabIndex={-1} className="section contact" aria-labelledby="kontak-title">
              <header className="section__head">
                <p className="eyebrow">Kontak</p>
                <h2 id="kontak-title" className="section__title contact__title">
                  Mari berbincang.
                </h2>
              </header>

              <p className="contact__lead">
                Punya ide proyek web atau ingin berkolaborasi untuk lomba? Kirim email atau lihat repositori publik saya.
              </p>

              <div className="contact__actions">
                {email && (
                  <a className="btn btn--primary" href={email.href}>
                    <span>Kirim email</span>
                    <ArrowIcon direction="right" />
                  </a>
                )}
                {github && (
                  <a className="btn btn--glass" href={github.href} {...external(github.href)}>
                    <span>GitHub</span>
                    <ExternalIcon />
                    <span className="sr-only"> (tab baru)</span>
                  </a>
                )}
              </div>

              {verifiedLinks.length > 0 && (
                <LiquidGlass asChild variant="frosted" className="contact__tray">
                  <ul className="contact__list">
                    {verifiedLinks.map(c => (
                      <li key={c.label}>
                        <a className="contact__row" href={c.href} {...external(c.href)}>
                          <span className="label contact__label">
                            <ContactIcon label={c.label} value={c.value} href={c.href} />
                            <span>{c.label}</span>
                          </span>
                          <span className="contact__value">
                            {c.value}
                            {c.href.startsWith('http') && <span className="sr-only"> (tab baru)</span>}
                          </span>
                          <span className="contact__arrow" aria-hidden="true">
                            {c.href.startsWith('http') ? '↗' : '→'}
                          </span>
                        </a>
                      </li>
                    ))}
                  </ul>
                </LiquidGlass>
              )}
            </section>
            </div>
          </>
        )}
      </main>

        <footer className="site-footer app-shell__body">
        <div className="container site-footer__inner">
          <span>{identity.fullName}</span>
          <span>Purwokerto · 2026</span>
        </div>
      </footer>
      </div>

      {!certRoute.active && (
        <DetailDialog
          project={route.detail}
          src={route.detail ? route.detail.image || srcs?.[projects.indexOf(route.detail)] : undefined}
          reduced={reduced}
          originRef={detailOriginRef}
          backLabel="Kembali"
          onClose={route.close}
        />
      )}
    </>
  );
}
