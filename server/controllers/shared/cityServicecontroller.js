const CityService = require('../../models/shared/CityService.model');
const { buildSafeRegex } = require("../../utils/safeRegex");
// ─── Helper ───────────────────────────────────────────────────────────────────
const toSlug = (str) =>
  str.toLowerCase().trim().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');

const buildQuestion = (keyword, cityName) =>
  `Best ${keyword} Interior Designers in ${cityName}?`;

// ═══════════════════════════════════════════════════════════════════════════════
// PUBLIC ROUTES (no auth needed)
// ═══════════════════════════════════════════════════════════════════════════════

// GET /api/city-services/public
// Returns all active cities with their active keywords (question format)
exports.getPublicCities = async (req, res) => {
  try {
    const cities = await CityService.find({ isActive: true })
      .sort({ displayOrder: 1, name: 1 })
      .select('name slug keywords');

    const formatted = cities.map((city) => ({
      _id: city._id,
      name: city.name,
      slug: city.slug,
      keywords: city.keywords
        .filter((k) => k.isActive)
        .sort((a, b) => b.searchVolume - a.searchVolume)
        .map((k) => ({
          _id: k._id,
          slug: k.slug,
          label: k.label,
          question: k.question,               // ← LLM / SEO friendly
          displayText: `${k.label} Interior Designers in ${city.name}`, // card text
        })),
    }));

    res.json({ success: true, data: formatted });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/city-services/public/:citySlug
// Single city for dedicated SEO pages  e.g. /interior-designers/hyderabad
exports.getPublicCity = async (req, res) => {
  try {
    const city = await CityService.findOne({ slug: req.params.citySlug, isActive: true });
    if (!city) return res.status(404).json({ success: false, message: 'City not found' });

    const formatted = {
      _id: city._id,
      name: city.name,
      slug: city.slug,
      state: city.state,
      keywords: city.keywords
        .filter((k) => k.isActive)
        .sort((a, b) => b.searchVolume - a.searchVolume)
        .map((k) => ({
          _id: k._id,
          slug: k.slug,
          label: k.label,
          question: k.question,
          displayText: `${k.label} Interior Designers in ${city.name}`,
        })),
    };

    res.json({ success: true, data: formatted });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ═══════════════════════════════════════════════════════════════════════════════
// ADMIN ROUTES (protect middleware se cover karo)
// ═══════════════════════════════════════════════════════════════════════════════

// GET /api/city-services  — paginated list for admin panel
exports.getAllCities = async (req, res) => {
  try {
    const { page = 1, limit = 20, search = '' } = req.query;
    const query = search ? { name: buildSafeRegex(search) } : {};

    const [cities, total] = await Promise.all([
      CityService.find(query)
        .sort({ displayOrder: 1, name: 1 })
        .skip((page - 1) * limit)
        .limit(Number(limit)),
      CityService.countDocuments(query),
    ]);

    res.json({ success: true, data: cities, total, page: Number(page), limit: Number(limit) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/city-services/:id
exports.getCityById = async (req, res) => {
  try {
    const city = await CityService.findById(req.params.id);
    if (!city) return res.status(404).json({ success: false, message: 'Not found' });
    res.json({ success: true, data: city });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/city-services  — create city with keywords
exports.createCity = async (req, res) => {
  try {
    const { name, state, displayOrder, keywords = [] } = req.body;

    const citySlug = toSlug(name);
    const exists = await CityService.findOne({ slug: citySlug });
    if (exists) return res.status(400).json({ success: false, message: 'City already exists' });

    const processedKeywords = keywords.map((kw) => {
      const label = typeof kw === 'string' ? kw : kw.label;
      return {
        slug: toSlug(label),
        label,
        question: buildQuestion(label, name),
        searchVolume: kw.searchVolume || 0,
        isActive: kw.isActive !== false,
      };
    });

    const city = await CityService.create({
      name,
      slug: citySlug,
      state: state || '',
      displayOrder: displayOrder || 0,
      keywords: processedKeywords,
    });

    res.status(201).json({ success: true, data: city });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/city-services/:id  — update city meta (not keywords)
exports.updateCity = async (req, res) => {
  try {
    const { name, state, displayOrder, isActive } = req.body;
    const update = {};
    if (name !== undefined) { update.name = name; update.slug = toSlug(name); }
    if (state !== undefined) update.state = state;
    if (displayOrder !== undefined) update.displayOrder = displayOrder;
    if (isActive !== undefined) update.isActive = isActive;

    const city = await CityService.findByIdAndUpdate(req.params.id, update, { new: true });
    if (!city) return res.status(404).json({ success: false, message: 'Not found' });

    res.json({ success: true, data: city });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// DELETE /api/city-services/:id
exports.deleteCity = async (req, res) => {
  try {
    await CityService.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'City deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ── Keyword management inside a city ──────────────────────────────────────────

// POST /api/city-services/:id/keywords  — add keyword(s) to city
exports.addKeywords = async (req, res) => {
  try {
    const { keywords = [] } = req.body; // array of strings or {label, searchVolume}
    const city = await CityService.findById(req.params.id);
    if (!city) return res.status(404).json({ success: false, message: 'City not found' });

    const newKws = keywords.map((kw) => {
      const label = typeof kw === 'string' ? kw : kw.label;
      return {
        slug: toSlug(label),
        label,
        question: buildQuestion(label, city.name),
        searchVolume: kw.searchVolume || 0,
        isActive: kw.isActive !== false,
      };
    });

    city.keywords.push(...newKws);
    await city.save();

    res.json({ success: true, data: city });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/city-services/:id/keywords/:kwId  — update single keyword
exports.updateKeyword = async (req, res) => {
  try {
    const { label, searchVolume, isActive } = req.body;
    const city = await CityService.findById(req.params.id);
    if (!city) return res.status(404).json({ success: false, message: 'City not found' });

    const kw = city.keywords.id(req.params.kwId);
    if (!kw) return res.status(404).json({ success: false, message: 'Keyword not found' });

    if (label !== undefined) {
      kw.label = label;
      kw.slug = toSlug(label);
      kw.question = buildQuestion(label, city.name);
    }
    if (searchVolume !== undefined) kw.searchVolume = searchVolume;
    if (isActive !== undefined) kw.isActive = isActive;

    await city.save();
    res.json({ success: true, data: city });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// DELETE /api/city-services/:id/keywords/:kwId
exports.deleteKeyword = async (req, res) => {
  try {
    const city = await CityService.findById(req.params.id);
    if (!city) return res.status(404).json({ success: false, message: 'City not found' });

    city.keywords = city.keywords.filter((k) => k._id.toString() !== req.params.kwId);
    await city.save();
    res.json({ success: true, data: city });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};