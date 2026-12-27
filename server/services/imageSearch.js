const mongoose = require('mongoose');
const CatalogImage = require('../models/shared/catalogImageModel');
const QueryCache = require('../models/shared/imageQueryCacheModel');

const { isIndianText } = require('../utils/indian');

const DAY = 24 * 60 * 60 * 1000;
const MEMORY_TTL = 10 * 60 * 1000;
const MEMORY_MAX = 200;
const memory = new Map();
const inFlight = new Map();

const normalize = q => String(q).toLowerCase().replace(/\s+/g, ' ').trim().slice(0, 100);
const dbReady = () => mongoose.connection.readyState === 1;

// Keeps the Unsplash response shape the client already understands.
const toResult = img => ({
  id: img.sourceId,
  alt_description: img.alt,
  urls: { regular: img.url, small: img.thumbUrl || img.url },
  user: { name: img.creditName, links: { html: img.creditUrl } },
  source: img.source
});

const fromUnsplash = p => ({
  source: 'unsplash',
  sourceId: p.id,
  url: p.urls.regular,
  thumbUrl: p.urls.small,
  alt: p.alt_description || p.description || '',
  creditName: p.user?.name || '',
  creditUrl: p.user?.links?.html || '',
  isIndian: isIndianText(p.alt_description, p.description, p.location?.name, ...(p.tags || []).map(t => t.title))
});

async function fetchUnsplash(query, perPage) {
  const params = new URLSearchParams({ query, per_page: String(perPage), content_filter: 'high' });
  const res = await fetch(`https://api.unsplash.com/search/photos?${params}`, {
    headers: { Authorization: `Client-ID ${process.env.UNSPLASH_ACCESS_KEY}` },
    signal: AbortSignal.timeout(8000)
  });
  if (!res.ok) throw new Error(`Unsplash returned ${res.status}`);
  const data = await res.json();
  return (data.results || []).map(fromUnsplash);
}

async function fetchPexels(query, perPage) {
  const params = new URLSearchParams({ query, per_page: String(perPage) });
  const res = await fetch(`https://api.pexels.com/v1/search?${params}`, {
    headers: { Authorization: process.env.PEXELS_API_KEY },
    signal: AbortSignal.timeout(8000)
  });
  if (!res.ok) throw new Error(`Pexels returned ${res.status}`);
  const data = await res.json();
  return (data.photos || []).map(p => ({
    source: 'pexels',
    sourceId: `pexels-${p.id}`,
    url: p.src.large,
    thumbUrl: p.src.medium,
    alt: p.alt || '',
    creditName: `${p.photographer} (Pexels)`,
    creditUrl: p.url,
    isIndian: isIndianText(p.alt)
  }));
}

// Unsplash first; Pexels covers quota errors, outages and empty results.
async function fetchStock(query, perPage) {
  if (!process.env.PEXELS_API_KEY) return fetchUnsplash(query, perPage);
  try {
    const found = await fetchUnsplash(query, perPage);
    if (found.length) return found;
  } catch (err) {
    console.warn('Unsplash failed, trying Pexels:', err.message);
  }
  return fetchPexels(query, perPage);
}

const STOCK = ['unsplash', 'pexels'];

// Served without waiting for stock APIs: our own images, then stored Indian stock.
// A tag such as "living room" matches the search "indian living room luxury interior".
const curated = async (key, limit) => (await CatalogImage
  .find({ status: 'approved', $or: [{ source: { $nin: STOCK } }, { isIndian: true }] })
  .sort({ priority: -1, createdAt: -1 }).limit(1000).lean())
  .filter(img => img.queries.some(tag => tag && ` ${key} `.includes(` ${tag} `)))
  .slice(0, limit);

// Saves stock results. The URL is written only once, so a CDN copy is never overwritten,
// and isIndian is only ever switched on.
const save = (images, tags) => images.length && CatalogImage.bulkWrite(images.map(({ source, sourceId, url, thumbUrl, isIndian, ...rest }) => ({
  updateOne: {
    filter: { source, sourceId },
    update: {
      $set: { ...rest, ...(isIndian && { isIndian }) },
      $setOnInsert: { url, thumbUrl },
      $addToSet: { queries: { $each: tags } }
    },
    upsert: true
  }
})));

async function byIds(ids) {
  const rows = await CatalogImage.find({ source: { $in: STOCK }, sourceId: { $in: ids }, status: 'approved' }).lean();
  const map = new Map(rows.map(r => [r.sourceId, r]));
  return ids.map(id => map.get(id)).filter(Boolean);
}

async function load(key, perPage) {
  if (!dbReady()) return (await fetchStock(key, perPage)).map(toResult);

  const own = await curated(key, perPage);
  if (own.length >= perPage) return own.map(toResult);

  const cacheKey = `${key}|${perPage}`;
  const cached = await QueryCache.findOne({ key: cacheKey }).lean();
  let stock;
  if (cached && Date.now() - cached.fetchedAt < DAY) {
    stock = await byIds(cached.sourceIds);
  } else {
    try {
      const fresh = await fetchStock(key, perPage);
      await save(fresh, [key]);
      const ids = fresh.map(i => i.sourceId);
      await QueryCache.updateOne({ key: cacheKey }, { sourceIds: ids, fetchedAt: new Date() }, { upsert: true });
      stock = await byIds(ids);
    } catch (err) {
      // Quota exhausted / Unsplash down: serve what the catalog already has.
      console.warn('Unsplash unavailable, using catalog:', err.message);
      stock = await CatalogImage.find({ queries: key, source: { $in: STOCK }, status: 'approved' }).limit(perPage).lean();
      if (!stock.length && !own.length) throw err;
    }
  }
  const seen = new Set(own.map(i => i.sourceId));
  const rest = stock.filter(i => !seen.has(i.sourceId)).sort((a, b) => Number(b.isIndian) - Number(a.isIndian));
  return [...own, ...rest].slice(0, perPage).map(toResult);
}

async function searchImages(query, perPage = 8) {
  const key = normalize(query);
  const size = Math.min(30, Math.max(1, parseInt(perPage, 10) || 8));
  const memoKey = `${key}|${size}`;
  const hit = memory.get(memoKey);
  if (hit && hit.expires > Date.now()) return hit.results;
  if (!inFlight.has(memoKey)) {
    inFlight.set(memoKey, load(key, size).then(results => {
      if (memory.size >= MEMORY_MAX) memory.delete(memory.keys().next().value);
      memory.set(memoKey, { results, expires: Date.now() + MEMORY_TTL });
      return results;
    }).finally(() => inFlight.delete(memoKey)));
  }
  return inFlight.get(memoKey);
}

// Daily collection: keeps only Indian results, filed under their category.
async function harvest(jobs) {
  let stored = 0;
  for (const { query, category } of jobs) {
    try {
      const found = [];
      if (process.env.UNSPLASH_ACCESS_KEY) found.push(...await fetchUnsplash(query, 30).catch(() => []));
      if (process.env.PEXELS_API_KEY) found.push(...await fetchPexels(query, 30).catch(() => []));
      const indian = found.filter(i => i.isIndian);
      await save(indian, [category, 'luxury interior design']);
      stored += indian.length;
    } catch (err) {
      console.warn(`Skipped "${query}":`, err.message);
    }
  }
  return stored;
}

// Copies Indian Pexels photos to our Cloudinary CDN. Unsplash files stay on
// Unsplash's CDN because its API rules require hotlinking.
async function copyToCdn(upload, limit = 50) {
  const rows = await CatalogImage.find({ source: 'pexels', isIndian: true, url: /^https:\/\/images\.pexels\.com/ }).limit(limit);
  let copied = 0;
  for (const row of rows) {
    try {
      const { secure_url } = await upload(row.url, { folder: 'somyalaya/indian', public_id: row.sourceId, overwrite: false });
      await CatalogImage.updateOne({ _id: row._id }, { url: secure_url, thumbUrl: secure_url });
      copied++;
    } catch (err) {
      console.warn('CDN copy failed:', row.sourceId, err.message);
    }
  }
  return copied;
}

module.exports = { harvest, copyToCdn, searchImages, normalize, clearMemory: () => memory.clear() };
