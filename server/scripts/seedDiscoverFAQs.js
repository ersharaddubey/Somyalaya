require('dotenv').config();
const mongoose = require('mongoose');
const Question = require('../models/shared/Discovermodels.js'); 
const faqs = require('./interiorDesignFAQs.seed.js'); 
async function seedFAQs() {
  try {
    const mongoUri = process.env.MONGODB_URI;
    if (!mongoUri) {
      console.error('ERROR: MONGODB_URI not found in your .env file.');
      process.exit(1);
    }

    console.log('Connecting to MongoDB...');
    await mongoose.connect(mongoUri);
    console.log('Connected.');

    console.log(`Preparing to insert ${faqs.length} FAQs...`);

    const existing = await Question.find({}, { questionText: 1 }).lean();
    const existingSet = new Set(existing.map(q => q.questionText.trim().toLowerCase()));

    const toInsert = faqs.filter(
      f => !existingSet.has(f.questionText.trim().toLowerCase())
    );

    if (toInsert.length === 0) {
      console.log('All FAQs already exist in the database. Nothing to insert.');
    } else {
      const result = await Question.insertMany(toInsert, { ordered: false });
      console.log(`Inserted ${result.length} new FAQs.`);
      console.log(`Skipped ${faqs.length - toInsert.length} duplicates already in the DB.`);
    }

    await mongoose.disconnect();
    console.log('Done. Disconnected from MongoDB.');
    process.exit(0);
  } catch (err) {
    console.error('Seeding failed:', err.message);
    process.exit(1);
  }
}

seedFAQs();