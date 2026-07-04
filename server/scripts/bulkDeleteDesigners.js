require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/shared/User');
const ArchivedFaq = require('../models/shared/ArchivedFaq');

const KEEP_PER_CITY = 15;
const DRY_RUN = process.argv.includes('--dry-run');

const shuffle = (arr) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

async function main() {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log(`✅ Connected to DB${DRY_RUN ? ' (DRY RUN — kuch delete nahi hoga)' : ''}\n`);

  const cities = await User.distinct('city', { role: 'designer' });
  console.log(`Total cities found: ${cities.length}\n`);

  let totalToDelete = 0;
  let totalFaqsArchived = 0;
  const summary = [];

  for (const city of cities) {
    if (!city) continue; // skip blank city field

    const designers = await User.find(
      { role: 'designer', city },
      { _id: 1, name: 1, email: 1, portfolio: 1 }
    );

    if (designers.length <= KEEP_PER_CITY) {
      summary.push({ city, total: designers.length, kept: designers.length, deleted: 0 });
      continue;
    }

    const shuffled = shuffle(designers);
    const toDelete = shuffled.slice(KEEP_PER_CITY);
    const idsToDelete = toDelete.map(d => d._id);

    // Archive FAQs of all designers being deleted (same logic as single delete)
    const faqsToArchive = [];
    for (const designer of toDelete) {
      for (const portfolioItem of (designer.portfolio || [])) {
        for (const faq of (portfolioItem.faqs || [])) {
          if (faq.question && faq.answer) {
            faqsToArchive.push({
              question: faq.question,
              answer: faq.answer,
              designerId: ArchivedFaq.DEFAULT_DESIGNER_ID,
              designerEmail: ArchivedFaq.DEFAULT_DESIGNER_EMAIL,
              designerName: ArchivedFaq.DEFAULT_DESIGNER_NAME,
            });
          }
        }
      }
    }

    if (!DRY_RUN) {
      if (faqsToArchive.length > 0) {
        await ArchivedFaq.insertMany(faqsToArchive);
      }
      await User.deleteMany({ _id: { $in: idsToDelete } });
    }

    totalToDelete += idsToDelete.length;
    totalFaqsArchived += faqsToArchive.length;
    summary.push({
      city,
      total: designers.length,
      kept: KEEP_PER_CITY,
      deleted: idsToDelete.length,
      faqsArchived: faqsToArchive.length
    });
  }

  console.log('--- Summary ---');
  summary.forEach(s => {
    if (s.deleted > 0) {
      console.log(`${s.city}: ${s.total} total → kept ${s.kept}, deleted ${s.deleted}, FAQs archived ${s.faqsArchived}`);
    } else {
      console.log(`${s.city}: ${s.total} total (≤${KEEP_PER_CITY}, kuch delete nahi hua)`);
    }
  });

  console.log(`\nTotal designers ${DRY_RUN ? 'jo delete honge' : 'delete hue'}: ${totalToDelete}`);
  console.log(`Total FAQs archived: ${totalFaqsArchived}`);

  await mongoose.disconnect();
}

main().catch(err => {
  console.error('❌ Script failed:', err);
  process.exit(1);
});