// After `vite build`: writes per-route HTML (title, description, canonical) for
// crawlers that do not run JavaScript, plus sitemap.xml.
import fs from 'node:fs/promises';
import { loadEnv } from 'vite';

const SITE = 'https://www.somyalaya.com';
const env = loadEnv('production', process.cwd(), '');
const API = env.VITE_API_URL;
const routes = JSON.parse(await fs.readFile('src/seo/routes.json', 'utf8'));
const template = await fs.readFile('dist/index.html', 'utf8');
const esc = v => String(v).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const setMeta = (html, attr, key, value) => html.replace(
  new RegExp(`(<meta ${attr}="${key}" content=")[^"]*(")`),
  (_, a, b) => a + esc(value) + b);

for (const [route, { title, description }] of Object.entries(routes)) {
  let html = template.replace(/<title>[^<]*<\/title>/, () => `<title>${esc(title)}</title>`);
  html = setMeta(html, 'name', 'description', description);
  html = setMeta(html, 'property', 'og:title', title);
  html = setMeta(html, 'property', 'og:description', description);
  html = setMeta(html, 'name', 'twitter:title', title);
  html = setMeta(html, 'name', 'twitter:description', description);
  // dist/index.html is also the fallback for dynamic URLs, so it gets no fixed canonical.
  if (route !== '/') {
    html = html.replace('</head>', () => `<link rel="canonical" href="${SITE}${route}">\n</head>`);
    await fs.mkdir(`dist${route}`, { recursive: true });
  }
  await fs.writeFile(route === '/' ? 'dist/index.html' : `dist${route}/index.html`, html);
}

async function dynamicPaths(endpoint, toPath) {
  if (!API) return [];
  try {
    const res = await fetch(`${API}${endpoint}`, { signal: AbortSignal.timeout(20000) });
    if (!res.ok) throw new Error(res.status);
    const body = await res.json();
    return (Array.isArray(body) ? body : body.data || []).map(toPath).filter(Boolean);
  } catch (err) {
    console.warn(`sitemap: skipped ${endpoint} (${err.message})`);
    return [];
  }
}

const paths = [
  ...Object.keys(routes),
  ...await dynamicPaths('/api/products', p => p.slug && `/decor-store/${encodeURIComponent(p.slug)}`),
  ...await dynamicPaths('/api/public/designers', d => d._id && `/designers/${d.slug || d._id}`),
  ...await dynamicPaths('/api/public/projects', p => p.slug && `/projects/${encodeURIComponent(p.slug)}`)
];
await fs.writeFile('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map(p => `  <url><loc>${SITE}${p}</loc></url>`).join('\n')}
</urlset>
`);
console.log(`SEO: ${Object.keys(routes).length} pages, ${paths.length} sitemap URLs`);
