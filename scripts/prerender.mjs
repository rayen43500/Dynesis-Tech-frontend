/**
 * Static pre-rendering (SSG) of the public pages, run after `vite build` (client) and
 * `vite build --ssr src/entry-server.tsx` (server bundle in dist-ssr/).
 *
 * For every public page in French and English it writes an HTML file whose <body> already holds the
 * page content and whose <head> holds that page's title, description, canonical, hreflang and Open
 * Graph tags. The browser then hydrates it (src/main.tsx).
 *
 *   /             → dist/index.html          /en/           → dist/en/index.html
 *   /services     → dist/services.html       /en/services   → dist/en/services.html
 *
 * Netlify serves /services from services.html. Every other URL (dashboards, /login, /blog/<slug>…)
 * falls back to dist/app.html, the empty app shell (see netlify.toml).
 *
 * It also writes dist/sitemap.xml (public pages in both languages + published blog articles).
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const ssrEntry = path.join(root, 'dist-ssr', 'entry-server.js');
const API_BASE = (process.env.VITE_API_BASE_URL || 'https://dynesis-tech-backend.onrender.com').replace(/\/$/, '');

const SEO_START = '<!--seo:start-->';
const SEO_END = '<!--seo:end-->';
const ROOT_EMPTY = '<div id="root"></div>';

function fail(message) {
  console.error(`\n[prerender] ${message}\n`);
  process.exit(1);
}

const template = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
if (!template.includes(SEO_START) || !template.includes(SEO_END)) fail('index.html has no <!--seo:start--> / <!--seo:end--> markers.');
if (!template.includes(ROOT_EMPTY)) fail(`index.html has no empty ${ROOT_EMPTY}.`);

// 1. The app shell for every URL that is not pre-rendered: generic tags, empty root.
fs.writeFileSync(path.join(dist, 'app.html'), template);

// 2. The public pages.
const server = await import(pathToFileURL(ssrEntry).href);
const urls = server.prerenderUrls();

function outputFile(url) {
  if (url === '/') return path.join(dist, 'index.html');
  if (url.endsWith('/')) return path.join(dist, url, 'index.html');
  return path.join(dist, `${url}.html`);
}

for (const url of urls) {
  const { html, head, language } = await server.render(url);
  if (!html.trim()) fail(`${url} rendered empty.`);
  const start = template.indexOf(SEO_START);
  const end = template.indexOf(SEO_END) + SEO_END.length;
  const page = (template.slice(0, start) + SEO_START + '\n    ' + head + '\n    ' + SEO_END + template.slice(end))
    .replace(/<html lang="[a-z-]+"/, `<html lang="${language}"`)
    .replace(ROOT_EMPTY, `<div id="root">${html}</div>`);
  const file = outputFile(url);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, page);
  console.log(`[prerender] ${url.padEnd(22)} → ${path.relative(root, file)} (${(page.length / 1024).toFixed(1)} kB)`);
}

// 3. sitemap.xml: public pages (both languages, hreflang alternates) + published blog articles.
const today = new Date().toISOString().slice(0, 10);

async function fetchArticles() {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    const res = await fetch(`${API_BASE}/api/v1/public/blog`, { signal: controller.signal });
    clearTimeout(timer);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const body = await res.json();
    const items = Array.isArray(body?.data) ? body.data : [];
    return items.filter((item) => item?.slug && item.published !== false);
  } catch (error) {
    console.warn(`[prerender] blog articles not added to the sitemap (${error.message}).`);
    return [];
  }
}

function urlEntry(routePath, lastmod, changefreq, priority) {
  const links = server.LANGUAGES.map(
    (lang) => `    <xhtml:link rel="alternate" hreflang="${lang}" href="${server.absoluteUrl(server.localizedPath(routePath, lang))}" />`
  );
  links.push(`    <xhtml:link rel="alternate" hreflang="x-default" href="${server.absoluteUrl(server.localizedPath(routePath, 'fr'))}" />`);
  return server.LANGUAGES.map(
    (lang) => `  <url>
    <loc>${server.absoluteUrl(server.localizedPath(routePath, lang))}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>${changefreq}</changefreq>
    <priority>${priority.toFixed(1)}</priority>
${links.join('\n')}
  </url>`
  ).join('\n');
}

const articles = await fetchArticles();
const entries = [
  ...server.PUBLIC_PAGES.map((page) => urlEntry(page.path, today, page.changefreq, page.priority)),
  ...articles.map((article) =>
    urlEntry(`/blog/${article.slug}`, String(article.updatedAt || article.publishedAt || today).slice(0, 10), 'monthly', 0.6)
  )
];
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${entries.join('\n')}
</urlset>
`;
fs.writeFileSync(path.join(dist, 'sitemap.xml'), sitemap);
if (process.argv.includes('--write-public')) fs.writeFileSync(path.join(root, 'public', 'sitemap.xml'), sitemap);
console.log(`[prerender] sitemap.xml: ${server.PUBLIC_PAGES.length * 2} pages + ${articles.length * 2} articles`);

// The server bundle is a build artefact only.
fs.rmSync(path.join(root, 'dist-ssr'), { recursive: true, force: true });
