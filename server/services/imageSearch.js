const mongoose = require('mongoose');
const CatalogImage = require('../models/shared/catalogImageModel');
const QueryCache = require('../models/shared/imageQueryCacheModel');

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
  creditUrl: p.user?.links?.html || ''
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

// Own/licensed images added by an admin, matched on their query tags.
// A tag such as "living room" matches the search "indian living room luxury interior".
const curated = async (key, limit) => (await CatalogImage
  .find({ status: 'approved', source: { $ne: 'unsplash' } })
  .sort({ priority: -1, createdAt: -1 }).limit(500).lean())
  .filter(img => img.queries.some(tag => tag && ` ${key} `.includes(` ${tag} `)))
  .slice(0, limit);

async function byIds(ids) {
  const rows = await CatalogImage.find({ source: 'unsplash', sourceId: { $in: ids }, status: 'approved' }).lean();
  const map = new Map(rows.map(r => [r.sourceId, r]));
  return ids.map(id => map.get(id)).filter(Boolean);
}

async function load(key, perPage) {
  if (!dbReady()) return (await fetchUnsplash(key, perPage)).map(toResult);

  const own = await curated(key, perPage);
  if (own.length >= perPage) return own.map(toResult);

  const cacheKey = `${key}|${perPage}`;
  const cached = await QueryCache.findOne({ key: cacheKey }).lean();
  let stock;
  if (cached && Date.now() - cached.fetchedAt < DAY) {
    stock = await byIds(cached.sourceIds);
  } else {
    try {
      const fresh = await fetchUnsplash(key, perPage);
      if (fresh.length) {
        await CatalogImage.bulkWrite(fresh.map(({ source, sourceId, ...rest }) => ({
          updateOne: {
            filter: { source, sourceId },
            update: { $set: rest, $addToSet: { queries: key } },
            upsert: true
          }
        })));
      }
      const ids = fresh.map(i => i.sourceId);
      await QueryCache.updateOne({ key: cacheKey }, { sourceIds: ids, fetchedAt: new Date() }, { upsert: true });
      stock = await byIds(ids);
    } catch (err) {
      // Quota exhausted / Unsplash down: serve what the catalog already has.
      console.warn('Unsplash unavailable, using catalog:', err.message);
      stock = await CatalogImage.find({ queries: key, source: 'unsplash', status: 'approved' }).limit(perPage).lean();
      if (!stock.length && !own.length) throw err;
    }
  }
  return [...own, ...stock].slice(0, perPage).map(toResult);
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

module.exports = { searchImages, normalize, clearMemory: () => memory.clear() };
