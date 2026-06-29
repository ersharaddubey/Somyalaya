require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/shared/User.js');

async function deleteDesigners() {
  try {
    const mongoUri = process.env.MONGODB_URI;
    if (!mongoUri) {
      console.error('ERROR: MONGODB_URI not found in your .env file.');
      process.exit(1);
    }

    console.log('Connecting to MongoDB...');
    await mongoose.connect(mongoUri);
    console.log('Connected.');

    const result = await User.deleteMany({ role: 'designer' });
    console.log(`Deleted ${result.deletedCount} designer profiles.`);

    await mongoose.disconnect();
    console.log('Done. Disconnected from MongoDB.');
    process.exit(0);
  } catch (err) {
    console.error('Deletion failed:', err.message);
    process.exit(1);
  }
}

deleteDesigners();