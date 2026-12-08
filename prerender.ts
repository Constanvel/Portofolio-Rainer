import fs from 'node:fs';
import path from 'node:path';
import { loadEnv, type Plugin, type ResolvedConfig } from 'vite';
import {
  achievements,
  archive,
  contacts,
  identity,
  isValidLink,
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

const workSummary = (w: Project) =>
  `<article><h3><a href="${esc(projectPath(w))}">${esc(w.title)}</a></h3>${p(w.roleTag)}${p(w.summary)}${p(w.purpose)}${p(`Periode: ${w.period}. ${w.team}`)}${p(w.contribution)}` +
  `${list([...(w.points ?? []), ...(w.caseStudy?.mine ?? [])])}<p>${a(projectPath(w), `Buka detail ${w.title}`)}${a(w.demoUrl, `Demo ${w.title}`)}${a(w.repoUrl, `Repo ${w.title}`)}</p></article>`;

const trail = (title: string, items: Learning[]) =>
  `<h3>${title}</h3><ul>${items.map(l => `<li>${esc(`${l.date}: ${l.title}, ${l.org}. ${l.concrete}`)} ${l.cert ? a(certPath(l.cert.href), `Lihat sertifikat ${l.title}`) : ''}</li>`).join('')}</ul>`;

const formatSkillLine = (s: (typeof skills)[number]) => {
  const names = s.items.map(item => item.label).join(', ');
  const works = s.works.map(w => (w.note ? `${w.label} (${w.note})` : w.label)).join(', ');
  return `${s.area}: ${names}${s.tools ? `. ${s.tools}` : ''}${works ? ` Dipakai di: ${works}.` : ''}`;
};

const homeBody = () =>
  `<main class="prerender"><h1>${esc(identity.name)}.</h1>${p(identity.role)}${p(identity.intro)}` +
  `<nav aria-label="Pintasan karya"><ul>${projects.map(w => `<li><a href="${esc(projectPath(w))}">${esc(w.shortTitle || w.title)}</a></li>`).join('')}</ul></nav>` +
  `<h2>Karya</h2>${[...projects, ...archive].map(workSummary).join('')}` +
  `<h2>Tentang</h2><blockquote>${p(identity.quote)}</blockquote>${p(identity.about)}<h3>Teknologi dan karya terkait</h3>${list(skills.map(formatSkillLine))}${trail('Jejak belajar', learning)}${trail('Pencapaian', achievements)}` +
  `<h2>Kontak</h2>${list(services.map(s => `${s.name}: ${s.text}`))}<p>${contacts.map(c => a(c.href, `${c.label}: ${c.value}`)).join('')}</p></main>`;

const projectBody = (w: Project) => {
  const cs = w.caseStudy;
  const dec = w.decision;
  const others = [...projects, ...archive].filter(item => slug(item) !== slug(w));
  return (
    `<main class="prerender">` +
    `<p><a href="/">Kembali ke portofolio ${esc(identity.fullName)}</a></p>` +
    `<h1>${esc(w.title)}</h1>` +
    `${p(w.roleTag)}${p(w.summary)}${w.purpose ? p(`Tujuan: ${w.purpose}`) : ''}${p(`Periode: ${w.period}. ${w.team}`)}` +
    `<p><strong>Kontribusi ${esc(identity.name)}:</strong> ${esc(w.contribution)}</p>` +
    (cs
      ? `<h2>${esc(cs.heading)}</h2>${p(`Kebutuhan pengguna: ${cs.need}`)}${list(cs.mine)}${p(cs.team)}${list(cs.layout.map(l => `${l.screen}: ${l.text}`))}`
      : '') +
    (dec
      ? `<h2>${esc(dec.heading)}</h2>${p(`Masalah pengguna: ${dec.problem}`)}${p(`Keputusan yang diambil: ${dec.choice}`)}${p(`Kontribusi ${identity.name}: ${dec.contribution}`)}`
      : '') +
    `${list(w.points ?? [])}` +
    `<p>${a(w.demoUrl, `Lihat demo ${w.title}`)}${a(w.repoUrl, `Lihat repo ${w.title}`)}</p>` +
    `<nav aria-label="Proyek lainnya"><h2>Proyek lainnya</h2><ul>${others.map(o => `<li><a href="${esc(projectPath(o))}">${esc(o.title)}</a></li>`).join('')}</ul></nav>` +
    `</main>`
  );
};

const certBody = (item: Learning & { cert: NonNullable<Learning['cert']> }) =>
  `<main class="prerender">` +
  `<p><a href="/">Kembali ke Tentang</a></p>` +
  `<h1>${esc(item.title)}</h1>` +
  `${p(`${item.date} · ${item.org}`)}${p(item.concrete)}` +
  `<p><a href="${esc(item.cert.href)}">${esc(item.cert.label)}</a></p>` +
  `</main>`;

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
    .replace(/\s*<link\s+rel="canonical"[^>]*\/?>/g, '')
    .replace(/\s*<meta\s+property="og:[^"]+"[\s\S]*?\/?>/g, '')
    .replace(/\s*<meta\s+name="twitter:[^"]+"[\s\S]*?\/?>/g, '')
    .replace(/\s*<script\s+type="application\/ld\+json">[\s\S]*?<\/script>/g, '');

  const imageUrl = absUrl(opts.siteUrl, opts.meta.image);
  const extras: string[] = [];
  if (opts.canonical) extras.push(`    <link rel="canonical" href="${esc(opts.canonical)}" />`);
  extras.push(`    <meta property="og:type" content="${esc(opts.meta.type)}" />`);
  extras.push(`    <meta property="og:locale" content="id_ID" />`);
  extras.push(`    <meta property="og:site_name" content="${esc(SITE_NAME)}" />`);
  extras.push(`    <meta property="og:title" content="${esc(opts.meta.title)}" />`);
  extras.push(`    <meta property="og:description" content="${esc(opts.meta.description)}" />`);
  if (opts.canonical) extras.push(`    <meta property="og:url" content="${esc(opts.canonical)}" />`);
  if (imageUrl) {
    extras.push(`    <meta property="og:image" content="${esc(imageUrl)}" />`);
    if (opts.meta.image === '/works/smk-school-tour.webp') {
      extras.push(`    <meta property="og:image:width" content="1440" />`);
      extras.push(`    <meta property="og:image:height" content="900" />`);
    }
    extras.push(`    <meta property="og:image:alt" content="${esc(opts.meta.imageAlt)}" />`);
  }
  extras.push(`    <meta name="twitter:card" content="summary_large_image" />`);
  extras.push(`    <meta name="twitter:title" content="${esc(opts.meta.title)}" />`);
  extras.push(`    <meta name="twitter:description" content="${esc(opts.meta.description)}" />`);
  if (imageUrl) extras.push(`    <meta name="twitter:image" content="${esc(imageUrl)}" />`);
  if (opts.jsonLd) extras.push(`    <script type="application/ld+json">${JSON.stringify(opts.jsonLd)}</script>`);

  if (extras.length) {
    out = out.replace('</head>', `${extras.join('\n')}\n  </head>`);
  }
  return out;
}

/** Prerender beranda, halaman proyek (/karya/<slug>), halaman sertifikat, robots.txt, canonical, Open Graph, dan sitemap. */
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
          /<div id="root"><main class="prerender">[\s\S]*?<\/main><\/div>/,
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
          /<div id="root"><main class="prerender">[\s\S]*?<\/main><\/div>/,
          `<div id="root">${certBody(c)}</div>`
        );

        const targetDir = path.join(outDir, 'sertifikat', id);
        fs.mkdirSync(targetDir, { recursive: true });
        fs.writeFileSync(path.join(targetDir, 'index.html'), pageHtml, 'utf-8');
        fs.writeFileSync(path.join(outDir, 'sertifikat', `${id}.html`), pageHtml, 'utf-8');
      }

      const robotsLines = ['User-agent: *', 'Allow: /'];
      if (siteUrl) robotsLines.push(`Sitemap: ${siteUrl}/sitemap.xml`);
      fs.writeFileSync(path.join(outDir, 'robots.txt'), `${robotsLines.join('\n')}\n`, 'utf-8');

      const sitemapPath = path.join(outDir, 'sitemap.xml');
      if (siteUrl) {
        const urls = [`${siteUrl}/`, ...allWorks.map(w => `${siteUrl}${projectPath(w)}`)];
        const xml =
          `<?xml version="1.0" encoding="UTF-8"?>\n` +
          `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
          urls.map(u => `  <url><loc>${esc(u)}</loc></url>`).join('\n') +
          `\n</urlset>\n`;
        fs.writeFileSync(sitemapPath, xml, 'utf-8');
      } else if (fs.existsSync(sitemapPath)) {
        fs.unlinkSync(sitemapPath);
      }
    },
  };
}
