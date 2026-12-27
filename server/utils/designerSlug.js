const User = require('../models/shared/userModel');
const slugify = require('./slugify');

// Gives a designer a readable URL once. It never changes afterwards, so shared links keep working.
module.exports = async function ensureSlug(designer) {
  if (designer.slug) return designer.slug;
  const base = slugify(designer.name) || 'designer';
  for (let n = 1; n <= 50; n++) {
    const slug = n === 1 ? base : `${base}-${n}`;
    if (await User.exists({ slug })) continue;
    try {
      await User.updateOne({ _id: designer._id, slug: { $in: [null, ''] } }, { slug });
      designer.slug = (await User.findById(designer._id).select('slug').lean()).slug;
      return designer.slug;
    } catch (err) {
      if (err.code !== 11000) throw err; // another request took this name: try the next one
    }
  }
};
