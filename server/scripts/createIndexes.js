// npm run indexes — creates missing indexes. Never drops existing ones.
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const load = dir => fs.readdirSync(dir, { withFileTypes: true }).forEach(e => {
  const p = path.join(dir, e.name);
  if (e.isDirectory()) load(p);
  else if (p.endsWith('.js')) require(p);
});

(async () => {
  if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is not set');
  load(path.join(__dirname, '..', 'models'));
  mongoose.set('autoIndex', false);
  await mongoose.connect(process.env.MONGODB_URI);
  for (const model of Object.values(mongoose.models)) {
    try {
      await model.createIndexes();
      console.log('ok', model.modelName);
    } catch (err) {
      console.error('FAILED', model.modelName, err.message);
      process.exitCode = 1;
    }
  }
  await mongoose.disconnect();
})().catch(err => { console.error(err.message); process.exit(1); });
