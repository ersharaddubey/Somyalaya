require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const path = require('path');
const User = require('../models/shared/User.js');

const designers = require(path.join(__dirname, 'designers_seed_data.json'));

async function seedDesigners() {
  try {
    const mongoUri = process.env.MONGODB_URI;
    if (!mongoUri) {
      console.error('ERROR: MONGODB_URI not found in your .env file.');
      process.exit(1);
    }

    console.log('Connecting to MongoDB...');
    await mongoose.connect(mongoUri);
    console.log('Connected.');

    console.log('Removing existing designer profiles...');
    const deleted = await User.deleteMany({ role: 'designer' });
    console.log(`Deleted ${deleted.deletedCount} existing designer profiles.`);

    console.log(`Preparing to insert ${designers.length} designer profiles...`);

    // Hash passwords manually since insertMany skips the pre('save') hook
    const hashed = await Promise.all(
      designers.map(async d => ({
        ...d,
        password: await bcrypt.hash(d.password, 10),
      }))
    );

    const result = await User.insertMany(hashed, { ordered: false });
    console.log(`Inserted ${result.length} new designer profiles.`);

    await mongoose.disconnect();
    console.log('Done. Disconnected from MongoDB.');
    process.exit(0);
  } catch (err) {
    console.error('Seeding failed:', err.message);
    process.exit(1);
  }
}

seedDesigners();