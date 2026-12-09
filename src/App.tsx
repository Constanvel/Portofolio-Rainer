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
import Trail from './components/Trail';
import ScrollTimeline, { type Milestone } from '@/components/ui/scroll-timeline';
import TumbleDeckShowcase, {
  type TumbleCard,
  type TumbleDeckShowcaseHandle,
} from '@/components/ui/tumble-deck-showcase';
import DitheredGraphic from '@/components/ui/dithered-graphic';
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

const PLAIN_LEARNING: Learning[] = learning.map(({ cert: _cert, ...rest }) => rest);
const LEARNING_MILESTONES: Milestone[] = PLAIN_LEARNING.map((item, idx) => ({
  id: `learning-${idx + 1}`,
  date: item.date,
  title: item.title,
  org: item.org,
  description: item.concrete,
}));
const PLAIN_ACHIEVEMENTS: Learning[] = achievements.map(({ cert: _cert, ...rest }) => rest);

const CERTIFICATE_ITEMS = [...learning, ...achievements].filter(
  (item): item is Learning & { cert: NonNullable<Learning['cert']> } => Boolean(item.cert)
);

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function wrapLines(text: string, maxChars: number, maxLines: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (next.length <= maxChars) {
      current = next;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length === maxLines - 1) break;
    }
  }
  if (current && lines.length < maxLines) lines.push(current);
  return lines;
}

function createPdfCertCoverSvg(item: Learning): string {
  const titleLines = wrapLines(item.title, 34, 2);
  const summaryLines = wrapLines(item.concrete, 58, 3);
  const orgLines = wrapLines(item.org, 48, 2);

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 870 600" width="870" height="600">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="58%" stop-color="#f7f9fc"/>
      <stop offset="100%" stop-color="#e0f2fe"/>
    </linearGradient>
    <linearGradient id="ribbon" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#38bdf8"/>
      <stop offset="100%" stop-color="#0284c7"/>
    </linearGradient>
  </defs>
  <rect width="870" height="600" rx="20" fill="url(#bg)"/>
  <rect x="24" y="24" width="822" height="552" rx="14" fill="none" stroke="#cbd5e1" stroke-width="1.5"/>
  <rect x="64" y="64" width="72" height="5" rx="2.5" fill="url(#ribbon)"/>
  <text x="64" y="102" font-family="system-ui, -apple-system, Segoe UI, sans-serif" font-size="16" font-weight="700" letter-spacing="2.4" fill="#0284c7">SERTIFIKAT PENCAPAIAN · PDF</text>
  <text x="806" y="102" text-anchor="end" font-family="system-ui, -apple-system, Segoe UI, sans-serif" font-size="16" font-weight="600" fill="#64748b">${escapeXml(item.date)}</text>
  ${titleLines
    .map(
      (line, idx) =>
        `<text x="64" y="${198 + idx * 54}" font-family="system-ui, -apple-system, Segoe UI, sans-serif" font-size="40" font-weight="700" fill="#101828">${escapeXml(line)}</text>`
    )
    .join('\n  ')}
  ${orgLines
    .map(
      (line, idx) =>
        `<text x="64" y="${308 + idx * 28}" font-family="system-ui, -apple-system, Segoe UI, sans-serif" font-size="21" font-weight="600" fill="#0369a1">${escapeXml(line)}</text>`
    )
    .join('\n  ')}
  <line x1="64" y1="382" x2="806" y2="382" stroke="#e2e8f0" stroke-width="1.5"/>
  ${summaryLines
    .map(
      (line, idx) =>
        `<text x="64" y="${432 + idx * 32}" font-family="system-ui, -apple-system, Segoe UI, sans-serif" font-size="22" font-weight="400" fill="#526174">${escapeXml(line)}</text>`
    )
    .join('\n  ')}
  <text x="64" y="544" font-family="system-ui, -apple-system, Segoe UI, sans-serif" font-size="15" font-weight="600" fill="#64748b">Constantine Rainer Simanjuntak</text>
  <rect x="642" y="518" width="164" height="36" rx="18" fill="#dbeafe"/>
  <text x="724" y="541" text-anchor="middle" font-family="system-ui, -apple-system, Segoe UI, sans-serif" font-size="14" font-weight="600" fill="#0369a1">Dokumen terverifikasi</text>
</svg>`;

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

const CERT_TUMBLE_CARDS: TumbleCard[] = CERTIFICATE_ITEMS.map(item => ({
  src: item.cert.href.toLowerCase().endsWith('.pdf') ? createPdfCertCoverSvg(item) : item.cert.href,
  alt: `Sertifikat ${item.title} (${item.org}, ${item.date})`,
}));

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

function ArrowIcon({ direction = 'right' }: { direction?: 'left' | 'right' | 'down' }) {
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
      ) : direction === 'left' ? (
        <path
          d="M12.75 8h-9.5m0 0L7 4.25M3.25 8 7 11.75"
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
  const certDeckRef = useRef<TumbleDeckShowcaseHandle | null>(null);
  const [activeCertIdx, setActiveCertIdx] = useState(0);
  const certReturnRef = useRef<{ scrollY: number; slug: string } | null>(null);
  const restoreCertRef = useRef(false);
  const wasCertActive = useRef(certRoute.active);
  const activeCertItem = CERTIFICATE_ITEMS[activeCertIdx] ?? CERTIFICATE_ITEMS[0];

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
            backdrop={
              <>
                <GradientWave isPlaying={!reduced} className="scale-[1.16]" />
                <div className="hero-dither-mask" aria-hidden="true">
                  <DitheredGraphic
                    variant="flow"
                    fadeDirection="top"
                    patternType="halftone"
                    pixelSize={3}
                    density={1.15}
                    intensity={1}
                    animationSpeed={0.2}
                    color={['#ffffff']}
                    opacity={1}
                    className="hero-dither-mask__canvas"
                  />
                </div>
              </>
            }
            bottomFade={false}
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
                      <p className="eyebrow">
                        Karya pilihan{' '}
                        <span className="arc-head__index">
                          · 01—{String(ARC_ITEMS.length).padStart(2, '0')}
                        </span>
                      </p>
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
              <div className="about__topo-bg" aria-hidden="true">
                <DitheredGraphic
                  variant="topography"
                  patternType="stipple"
                  pixelSize={2}
                  density={0.86}
                  intensity={0.95}
                  color={['#cbd5e1', '#bae6fd', '#7dd3fc']}
                  opacity={0.44}
                  className="about__topo-canvas"
                />
              </div>

              <div className="about__intro">
                <div className="about__intro-copy">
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
                </div>

                <div className="about__editorial-art" aria-hidden="true">
                  <DitheredGraphic
                    variant="torus"
                    patternType="bayer8"
                    pixelSize={3}
                    density={1.04}
                    intensity={1.12}
                    color={['#bae6fd', '#7dd3fc', '#38bdf8', '#0284c7']}
                    animationSpeed={0.14}
                    interactive={!isMobile}
                    opacity={0.94}
                    className="about__editorial-canvas"
                  />
                </div>
              </div>

              <div className="skills">
                <StackScrollShowcase
                  heading="Teknologi & Penerapan"
                  hint="Arahkan kursor ke ikon untuk melihat penjelasan & karya terkait."
                  items={STACK_ITEMS}
                  onSelectWork={(workSlug, trigger) => openDetailBySlug(workSlug, trigger)}
                />
              </div>

              <section className="about__learning" aria-labelledby="trail-title">
                <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
                  <h3 id="trail-title" className="eyebrow">
                    Jejak belajar
                  </h3>
                  <span className="text-[0.8rem] font-medium tabular-nums text-[#64748B]">
                    {LEARNING_MILESTONES.length} fase perjalanan
                  </span>
                </div>
                <ScrollTimeline milestones={LEARNING_MILESTONES} />
              </section>

              <div className="about__achievements">
                <Trail id="achievements-title" title="Pencapaian" items={PLAIN_ACHIEVEMENTS} />
              </div>

              <section className="cert-deck" aria-labelledby="sertifikat-title">
                <div className="cert-deck__head">
                  <div>
                    <p className="eyebrow">Sertifikat</p>
                    <h3 id="sertifikat-title" className="cert-deck__title">
                      Bukti belajar &amp; pencapaian
                    </h3>
                    <p className="cert-deck__hint">
                      Klik, seret kartu, atau gunakan panah untuk membalik sertifikat.
                    </p>
                  </div>
                  <div className="arc-ctrls" role="group" aria-label="Navigasi sertifikat">
                    <button
                      type="button"
                      className="btn btn--glass arc-ctrl"
                      aria-label="Sertifikat sebelumnya"
                      onClick={() => certDeckRef.current?.step(-1)}
                    >
                      <ArrowIcon direction="left" />
                    </button>
                    <button
                      type="button"
                      className="btn btn--glass arc-ctrl"
                      aria-label="Sertifikat berikutnya"
                      onClick={() => certDeckRef.current?.step(1)}
                    >
                      <ArrowIcon direction="right" />
                    </button>
                  </div>
                </div>

                <div className="cert-deck__stage">
                  <TumbleDeckShowcase
                    ref={certDeckRef}
                    cards={CERT_TUMBLE_CARDS}
                    height="clamp(340px, 46vh, 450px)"
                    aspect={1.45}
                    depth={5}
                    scrollPerCard={220}
                    wheelMode="horizontal"
                    imagePosition="center"
                    ariaLabel="Tumpukan kartu sertifikat"
                    onIndexChange={setActiveCertIdx}
                  />
                </div>

                {activeCertItem && (
                  <LiquidGlass asChild variant="frosted" className="cert-deck__footer">
                    <div className="cert-deck__footer-inner">
                      <div className="cert-deck__info">
                        <p className="cert-deck__meta">
                          {activeCertIdx + 1} / {CERTIFICATE_ITEMS.length} · {activeCertItem.date} ·{' '}
                          {activeCertItem.org}
                        </p>
                        <h4 className="cert-deck__active-title">{activeCertItem.title}</h4>
                        <p className="cert-deck__desc">{activeCertItem.concrete}</p>
                      </div>
                      <a
                        className="btn btn--primary cert-deck__cta"
                        href={certPath(activeCertItem.cert.href)}
                        data-cert={certSlug(activeCertItem.cert.href)}
                        onClick={e => {
                          if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                          e.preventDefault();
                          openCert(activeCertItem.cert.href);
                        }}
                      >
                        <span>Lihat sertifikat</span>
                        <ArrowIcon direction="right" />
                      </a>
                    </div>
                  </LiquidGlass>
                )}
              </section>
            </section>

            {/* Aksen divider Dithered Topography antara Tentang dan Kontak */}
            <div className="section-dither-divider" aria-hidden="true">
              <DitheredGraphic
                variant="topography"
                patternType="bayer8"
                pixelSize={2}
                density={0.84}
                intensity={1}
                color={['#cbd5e1', '#bae6fd', '#7dd3fc']}
                opacity={0.78}
                className="section-dither-divider__canvas"
              />
            </div>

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

        <footer className="site-footer app-shell__body" aria-label="Footer portofolio">
          <div className="container site-footer__bar">
            <div className="site-footer__identity">
              <span className="site-footer__name">{identity.fullName}</span>
              <span className="site-footer__meta">Frontend Developer · Purwokerto · 2026</span>
            </div>

            <nav className="site-footer__nav" aria-label="Navigasi footer">
              <a
                href="#beranda"
                onClick={e => {
                  e.preventDefault();
                  navigateToSection('beranda');
                }}
              >
                Beranda
              </a>
              <a
                href="#karya"
                onClick={e => {
                  e.preventDefault();
                  navigateToSection('karya');
                }}
              >
                Karya
              </a>
              <a
                href="#tentang"
                onClick={e => {
                  e.preventDefault();
                  navigateToSection('tentang');
                }}
              >
                Tentang
              </a>
              <a
                href="#kontak"
                onClick={e => {
                  e.preventDefault();
                  navigateToSection('kontak');
                }}
              >
                Kontak
              </a>
            </nav>

            {verifiedLinks.length > 0 && (
              <div className="site-footer__socials">
                {verifiedLinks.map(c => (
                  <a key={c.label} href={c.href} {...external(c.href)}>
                    <span>{c.label}</span>
                    {c.href.startsWith('http') && <span className="sr-only"> (tab baru)</span>}
                  </a>
                ))}
              </div>
            )}
          </div>

          <div className="site-footer__artwork">
            <div className="container site-footer__artwork-inner">
              <DitheredGraphic
                variant="wordmark"
                text="RAINER"
                maskMode="horizon-invert"
                patternType="bayer8"
                pixelSize={isMobile ? 2 : 3}
                density={1.1}
                intensity={1.08}
                color={['#bae6fd', '#7dd3fc', '#38bdf8', '#0ea5e9', '#0284c7']}
                animationSpeed={0.14}
                interactive={!isMobile}
                className="site-footer__dither"
                ariaLabel="Wordmark RAINER dengan pola ordered dithering biru Arctic"
              />
            </div>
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
