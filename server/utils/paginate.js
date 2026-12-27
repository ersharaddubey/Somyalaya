const MAX_LIMIT = 100;

// Opt-in: without ?page or ?limit the query is returned untouched, so existing
// callers keep working. Totals go in headers; the response body does not change.
async function paginate(req, res, query) {
  if (req.query.page === undefined && req.query.limit === undefined) return query;
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(MAX_LIMIT, Math.max(1, parseInt(req.query.limit, 10) || 24));
  const total = await query.model.countDocuments(query.getFilter());
  res.set({ 'X-Total-Count': total, 'X-Page': page, 'X-Total-Pages': Math.ceil(total / limit) });
  return query.skip((page - 1) * limit).limit(limit);
}

module.exports = paginate;
