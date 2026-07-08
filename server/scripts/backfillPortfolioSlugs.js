require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/shared/userModel');
const slugify = require('../utils/slugify');

const MONGODB_URI = process.env.MONGODB_URI;

const run = async () => {
  if (!MONGODB_URI) {
    console.error('MONGODB_URI not found in environment. Aborting.');
    process.exit(1);
  }

  await mongoose.connect(MONGODB_URI);
  console.log('Connected to MongoDB.');

  const designers = await User.find({
    role: 'designer',
    'portfolio.0': { $exists: true }
  });

  console.log(`Found ${designers.length} designer(s) with portfolio items.`);

  let totalUpdated = 0;

  for (const designer of designers) {
    let changed = false;

    designer.portfolio.forEach(item => {
      if (!item.slug) {
        const base = slugify(item.title) || 'project';
        const idSuffix = item._id.toString().slice(-6);
        item.slug = `${base}-${idSuffix}`;
        changed = true;
        totalUpdated += 1;
      }
    });

    if (changed) {
      await designer.save();
      console.log(`Updated designer: ${designer.name} (${designer._id})`);
    }
  }

  console.log(`Done. ${totalUpdated} portfolio item(s) backfilled with a slug.`);
  await mongoose.disconnect();
  process.exit(0);
};

run().catch(err => {
  console.error('Migration failed:', err);
  process.exit(1);
});