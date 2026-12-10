import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { loadEnv, type Plugin, type ResolvedConfig } from 'vite';
import {
  achievements,
  archive,
  contacts,
  identity,
  isValidLink,
  journeyMilestones,
  learning,
  projects,
  services,
  skills,
  slug,
  type Learning,
  type Project,
} from './src/content.ts';
import {
  absUrl,
  certMeta,
  certPath,
  certSlug,
  getSiteUrl,
  HOME_META,
  NOT_FOUND_META,
  profileJsonLd,
  projectJsonLd,
  projectMeta,
  projectPath,
  SITE_NAME,
  type PageMeta,
} from './src/seo.ts';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const p = (s?: string) => (s ? `<p>${esc(s)}</p>` : '');
const a = (href: string, label: string) => (isValidLink(href) || href.startsWith('/') ? `<a href="${esc(href)}">${esc(label)}</a> ` : '');
const list = (items: string[]) => (items.length ? `<ul>${items.map(i => `<li>${esc(i)}</li>`).join('')}</ul>` : '');

const imgTag = (src: string, alt: string, size?: { width: number; height: number }) =>
  src
    ? `<img src="${esc(src)}" alt="${esc(alt)}"${size ? ` width="${size.width}" height="${size.height}"` : ''} />`
    : '';

const headerNav = () =>
  `<header><p><a href="/">${esc(identity.fullName)} (${esc(identity.name)})</a></p>` +
  `<nav aria-label="Tautan utama"><a href="https://github.com/Constanvel">GitHub</a> <a href="mailto:rainersimanjuntak59@gmail.com">Email</a></nav></header>`;

const footerNav = () =>
  `<footer><p>${esc(identity.fullName)} (${esc(identity.name)} · @constanvel) — ${esc(identity.role)} ${esc(identity.school)}</p>` +
  `<nav aria-label="Daftar proyek"><ul>${[...projects, ...archive].map(w => `<li><a href="${esc(projectPath(w))}">${esc(w.title)}</a></li>`).join('')}</ul></nav></footer>`;

const workSummary = (w: Project) =>
  `<article><h3><a href="${esc(projectPath(w))}">${esc(w.title)}</a></h3>` +
  `${imgTag(w.image, w.alt || `Tampilan ${w.title}`, w.imageSize)}` +
  `${p(w.role)}${p(w.overview)}${p(`Periode: ${w.period}. ${w.team}`)}${p(w.contributionSummary)}` +
  `${w.tags?.length ? `<p>Teknologi utama: ${esc(w.tags.join(', '))}</p>` : ''}` +
  `${list(w.contributionPoints ?? [])}` +
  `<p>${a(projectPath(w), `Buka detail ${w.title}`)}${a(w.demoUrl, `Demo ${w.title}`)}${a(w.repoUrl, `Repo ${w.title}`)}</p></article>`;

const journeyList = () =>
  `<h3>Perjalanan &amp; Pencapaian</h3><ul>${journeyMilestones
    .map(m => `<li>${esc(`${m.year} (${m.period}): ${m.title}, ${m.org}. ${m.summary}`)} ${m.cert ? a(certPath(m.cert.href), `Lihat sertifikat ${m.title}`) : ''}</li>`)
    .join('')}</ul>`;

const formatSkillLine = (s: (typeof skills)[number]) => {
  const names = s.items.map(item => item.label).join(', ');
  const works = s.works.map(w => (w.note ? `${w.label} (${w.note})` : w.label)).join(', ');
  return `${s.area}: ${names}${s.tools ? `. ${s.tools}` : ''}${works ? ` Dipakai di: ${works}.` : ''}`;
};

const homeBody = () =>
  `<div class="prerender">${headerNav()}<main>` +
  `<h1>${esc(identity.fullName)} (${esc(identity.name)})</h1>` +
  `${p(`${identity.role} ${identity.school}`)}${p(identity.intro)}` +
  `<nav aria-label="Pintasan karya"><ul>${projects.map(w => `<li><a href="${esc(projectPath(w))}">${esc(w.shortTitle || w.title)}</a></li>`).join('')}</ul></nav>` +
  `<section aria-labelledby="karya-heading"><h2 id="karya-heading">Karya</h2>${[...projects, ...archive].map(workSummary).join('')}</section>` +
  `<section aria-labelledby="tentang-heading"><h2 id="tentang-heading">Tentang</h2><blockquote>${p(identity.quote)}</blockquote>${p(identity.about)}<h3>Teknologi dan karya terkait</h3>${list(skills.map(formatSkillLine))}${journeyList()}</section>` +
  `<section aria-labelledby="kontak-heading"><h2 id="kontak-heading">Kontak</h2>${list(services.map(s => `${s.name}: ${s.text}`))}<p>${contacts.map(c => a(c.href, `${c.label}: ${c.value}`)).join('')}</p></section>` +
  `</main>${footerNav()}</div>`;

const projectBody = (w: Project) => {
  const tech = w.technical;
  const others = [...projects, ...archive].filter(item => slug(item) !== slug(w));
  return (
    `<div class="prerender">${headerNav()}<main>` +
    `<nav aria-label="Breadcrumb"><a href="/">Beranda</a> / <span>${esc(w.title)}</span></nav>` +
    `<h1>${esc(w.title)}</h1>` +
    `${p(`${w.role} · ${w.period}`)}${p(w.overview)}` +
    `${imgTag(w.image, w.alt || `Tampilan ${w.title}`, w.imageSize)}` +
    `${w.tags?.length ? `<p><strong>Teknologi utama:</strong> ${esc(w.tags.join(', '))}</p>` : ''}` +
    `<h2>Masalah &amp; Solusi</h2>` +
    `${p(`Masalah pengguna: ${w.problem}`)}${p(`Solusi yang dibangun: ${w.solution}`)}` +
    `<h2>Kontribusi ${esc(identity.fullName)}</h2>` +
    `${p(w.contributionSummary)}${list(w.contributionPoints ?? [])}` +
    (tech
      ? `<h2>Detail teknis</h2>${list(tech.notes)}${tech.teamContext ? p(tech.teamContext) : ''}${tech.source ? `<p>${a(tech.source.href, tech.source.label)}</p>` : ''}`
      : '') +
    `<p>${a(w.demoUrl, `Buka demo ${w.title}`)}${a(w.repoUrl, `Lihat repositori ${w.title}`)}</p>` +
    `<nav aria-label="Proyek lainnya"><h2>Proyek lainnya</h2><ul>${others.map(o => `<li><a href="${esc(projectPath(o))}">${esc(o.title)}</a></li>`).join('')}</ul></nav>` +
    `</main>${footerNav()}</div>`
  );
};

const certBody = (item: Learning & { cert: NonNullable<Learning['cert']> }) =>
  `<div class="prerender">${headerNav()}<main>` +
  `<p><a href="/">Kembali ke portofolio ${esc(identity.fullName)}</a></p>` +
  `<h1>${esc(item.title)}</h1>` +
  `${p(`${item.date} · ${item.org}`)}${p(item.concrete)}` +
  `<p><a href="${esc(item.cert.href)}">${esc(item.cert.label)}</a></p>` +
  `</main>${footerNav()}</div>`;

const notFoundBody = () =>
  `<div class="prerender">${headerNav()}<main>` +
  `<h1>Halaman tidak ditemukan</h1>` +
  `<p>Alamat yang Anda buka tidak tersedia di portofolio ${esc(identity.fullName)}.</p>` +
  `<p><a href="/">Kembali ke beranda</a></p>` +
  `<nav aria-label="Karya pilihan"><h2>Karya pilihan</h2><ul>${projects.map(w => `<li><a href="${esc(projectPath(w))}">${esc(w.title)}</a></li>`).join('')}</ul></nav>` +
  `</main>${footerNav()}</div>`;

function getContentLastMod(): string | null {
  try {
    const out = execSync('git log -1 --format=%cI -- src/content.ts', { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
    return /^\d{4}-\d{2}-\d{2}T/.test(out) ? out : null;
  } catch {
    return null;
  }
}

function injectHeadTags(
  html: string,
  opts: {
    meta: PageMeta;
    canonical: string | null;
    siteUrl: string | null;
    jsonLd?: Record<string, unknown>;
  }
) {
  let out = html
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(opts.meta.title)}</title>`)
    .replace(/<meta\s+name="description"[\s\S]*?\/?>/, `<meta name="description" content="${esc(opts.meta.description)}" />`)
    .replace(/\s*<meta\s+name="robots"[^>]*\/?>/g, '')
    .replace(/\s*<link\s+rel="canonical"[^>]*\/?>/g, '')
    .replace(/\s*<meta\s+property="og:[^"]+"[\s\S]*?\/?>/g, '')
    .replace(/\s*<meta\s+name="twitter:[^"]+"[\s\S]*?\/?>/g, '')
    .replace(/\s*<script\s+type="application\/ld\+json">[\s\S]*?<\/script>/g, '');

  const imageUrl = absUrl(opts.siteUrl, opts.meta.image);
  const extras: string[] = [];
  extras.push(`    <meta name="robots" content="${esc(opts.meta.robots)}" />`);
  if (opts.canonical) extras.push(`    <link rel="canonical" href="${esc(opts.canonical)}" />`);
  extras.push(`    <meta property="og:type" content="${esc(opts.meta.type)}" />`);
  extras.push(`    <meta property="og:locale" content="id_ID" />`);
  extras.push(`    <meta property="og:site_name" content="${esc(SITE_NAME)}" />`);
  extras.push(`    <meta property="og:title" content="${esc(opts.meta.title)}" />`);
  extras.push(`    <meta property="og:description" content="${esc(opts.meta.description)}" />`);
  if (opts.canonical) extras.push(`    <meta property="og:url" content="${esc(opts.canonical)}" />`);
  if (imageUrl) {
    extras.push(`    <meta property="og:image" content="${esc(imageUrl)}" />`);
    if (opts.meta.imageWidth) extras.push(`    <meta property="og:image:width" content="${opts.meta.imageWidth}" />`);
    if (opts.meta.imageHeight) extras.push(`    <meta property="og:image:height" content="${opts.meta.imageHeight}" />`);
    extras.push(`    <meta property="og:image:alt" content="${esc(opts.meta.imageAlt)}" />`);
  }
  extras.push(`    <meta name="twitter:card" content="summary_large_image" />`);
  extras.push(`    <meta name="twitter:title" content="${esc(opts.meta.title)}" />`);
  extras.push(`    <meta name="twitter:description" content="${esc(opts.meta.description)}" />`);
  if (imageUrl) {
    extras.push(`    <meta name="twitter:image" content="${esc(imageUrl)}" />`);
    extras.push(`    <meta name="twitter:image:alt" content="${esc(opts.meta.imageAlt)}" />`);
  }
  if (opts.jsonLd) extras.push(`    <script type="application/ld+json">${JSON.stringify(opts.jsonLd)}</script>`);

  if (extras.length) {
    out = out.replace('</head>', `${extras.join('\n')}\n  </head>`);
  }
  return out;
}

/** Prerender beranda, halaman proyek (/karya/<slug>), sertifikat (noindex), 404.html, robots.txt, dan sitemap.xml. */
export default function prerender(): Plugin {
  let outDir = 'dist';
  let siteUrlOverride: string | undefined;

  return {
    name: 'portfolio-prerender',
    configResolved(config: ResolvedConfig) {
      outDir = path.resolve(config.root, config.build.outDir);
      const env = loadEnv(config.mode, config.root, 'VITE_');
      siteUrlOverride = env.VITE_SITE_URL || undefined;
    },
    transformIndexHtml(html) {
      const siteUrl = getSiteUrl(siteUrlOverride);
      const withHead = injectHeadTags(html, {
        meta: HOME_META,
        canonical: siteUrl ? `${siteUrl}/` : null,
        siteUrl,
        jsonLd: profileJsonLd(siteUrl),
      });
      return withHead.replace('<div id="root"></div>', `<div id="root">${homeBody()}</div>`);
    },
    closeBundle() {
      const indexPath = path.join(outDir, 'index.html');
      if (!fs.existsSync(indexPath)) return;
      const template = fs.readFileSync(indexPath, 'utf-8');
      const siteUrl = getSiteUrl(siteUrlOverride);
      const allWorks = [...projects, ...archive];

      for (const w of allWorks) {
        const meta = projectMeta(w);
        const route = projectPath(w);
        const pageHtml = injectHeadTags(template, {
          meta,
          canonical: siteUrl ? `${siteUrl}${route}` : null,
          siteUrl,
          jsonLd: projectJsonLd(w, siteUrl),
        }).replace(
          /<div id="root"><div class="prerender">[\s\S]*?<\/div><\/div>/,
          `<div id="root">${projectBody(w)}</div>`
        );

        const targetDir = path.join(outDir, 'karya', slug(w));
        fs.mkdirSync(targetDir, { recursive: true });
        fs.writeFileSync(path.join(targetDir, 'index.html'), pageHtml, 'utf-8');
        fs.writeFileSync(path.join(outDir, 'karya', `${slug(w)}.html`), pageHtml, 'utf-8');
      }

      const allCerts = [...learning, ...achievements].filter(
        (item): item is Learning & { cert: NonNullable<Learning['cert']> } => Boolean(item.cert)
      );
      for (const c of allCerts) {
        const meta = certMeta(c);
        const route = certPath(c.cert.href);
        const id = certSlug(c.cert.href);
        const pageHtml = injectHeadTags(template, {
          meta,
          canonical: siteUrl ? `${siteUrl}${route}` : null,
          siteUrl,
        }).replace(
          /<div id="root"><div class="prerender">[\s\S]*?<\/div><\/div>/,
          `<div id="root">${certBody(c)}</div>`
        );

        const targetDir = path.join(outDir, 'sertifikat', id);
        fs.mkdirSync(targetDir, { recursive: true });
        fs.writeFileSync(path.join(targetDir, 'index.html'), pageHtml, 'utf-8');
        fs.writeFileSync(path.join(outDir, 'sertifikat', `${id}.html`), pageHtml, 'utf-8');
      }

      const notFoundHtml = injectHeadTags(template, {
        meta: NOT_FOUND_META,
        canonical: null,
        siteUrl,
      }).replace(
        /<div id="root"><div class="prerender">[\s\S]*?<\/div><\/div>/,
        `<div id="root">${notFoundBody()}</div>`
      );
      fs.writeFileSync(path.join(outDir, '404.html'), notFoundHtml, 'utf-8');

      const robotsLines = ['User-agent: *', 'Allow: /'];
      if (siteUrl) robotsLines.push('', `Sitemap: ${siteUrl}/sitemap.xml`);
      fs.writeFileSync(path.join(outDir, 'robots.txt'), `${robotsLines.join('\n')}\n`, 'utf-8');

      const sitemapPath = path.join(outDir, 'sitemap.xml');
      if (siteUrl) {
        const lastmod = getContentLastMod();
        const urls = [`${siteUrl}/`, ...allWorks.map(w => `${siteUrl}${projectPath(w)}`)];
        const xml =
          `<?xml version="1.0" encoding="UTF-8"?>\n` +
          `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
          urls
            .map(u => (lastmod ? `  <url><loc>${esc(u)}</loc><lastmod>${esc(lastmod)}</lastmod></url>` : `  <url><loc>${esc(u)}</loc></url>`))
            .join('\n') +
          `\n</urlset>\n`;
        fs.writeFileSync(sitemapPath, xml, 'utf-8');
      } else if (fs.existsSync(sitemapPath)) {
        fs.unlinkSync(sitemapPath);
      }
    },
  };
}
