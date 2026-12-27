import { useEffect } from 'react';

// One owner for <title>, meta, canonical and JSON-LD. Several components can
// describe the same page; higher priority wins and schemas are unique by @type.
const entries = new Set();
const SITE = 'https://www.somyalaya.com';

const upsert = (selector, tag, attrs) => {
  let el = document.head.querySelector(selector);
  if (!el) {
    el = document.head.appendChild(document.createElement(tag));
  }
  Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
};

const meta = (attr, key, content) => content &&
  upsert(`meta[${attr}="${key}"]`, 'meta', { [attr]: key, content });

function apply() {
  const merged = {};
  const schemas = new Map();
  [...entries].sort((a, b) => a.priority - b.priority).forEach(({ data }) => {
    Object.entries(data).forEach(([k, v]) => { if (k !== 'schemas' && v !== undefined) merged[k] = v; });
    (data.schemas || []).forEach(s => schemas.set(s['@type'], s));
  });
  const { title, description, keywords, image, url, type, noIndex } = merged;
  const canonical = url || `${SITE}${window.location.pathname.replace(/(.)\/+$/, '$1')}`;
  if (title) document.title = title;
  meta('name', 'description', description);
  meta('name', 'keywords', keywords);
  meta('name', 'robots', noIndex ? 'noindex, nofollow' : 'index, follow');
  upsert('link[rel="canonical"]', 'link', { rel: 'canonical', href: canonical });
  meta('property', 'og:title', title);
  meta('property', 'og:description', description);
  meta('property', 'og:url', canonical);
  meta('property', 'og:type', type || 'website');
  meta('property', 'og:image', image || `${SITE}/somyalaya.jpeg`);
  meta('name', 'twitter:card', 'summary_large_image');
  meta('name', 'twitter:title', title);
  meta('name', 'twitter:description', description);
  meta('name', 'twitter:image', image || `${SITE}/somyalaya.jpeg`);
  document.head.querySelectorAll('script[data-seo]').forEach(el => el.remove());
  schemas.forEach(schema => {
    const el = document.createElement('script');
    el.type = 'application/ld+json';
    el.dataset.seo = '';
    el.textContent = JSON.stringify(schema);
    document.head.appendChild(el);
  });
}

export function useHead(data, priority = 1) {
  const key = JSON.stringify(data);
  useEffect(() => {
    const entry = { data: JSON.parse(key), priority };
    entries.add(entry);
    apply();
    return () => { entries.delete(entry); apply(); };
  }, [key, priority]);
}
