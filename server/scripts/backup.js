// Usage: npm run backup            -> server/backups/<timestamp>/*.json
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
const { EJSON } = mongoose.mongo.BSON;

(async () => {
  if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is not set');
  await mongoose.connect(process.env.MONGODB_URI);
  const db = mongoose.connection.db;
  const dir = path.join(__dirname, '..', 'backups', new Date().toISOString().replace(/[:.]/g, '-'));
  fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
  const manifest = {};
  for (const { name, type } of await db.listCollections().toArray()) {
    if (type !== 'collection' || name.startsWith('system.')) continue;
    const docs = await db.collection(name).find().toArray();
    const indexes = await db.collection(name).indexes();
    fs.writeFileSync(path.join(dir, `${name}.json`), EJSON.stringify({ indexes, docs }, { relaxed: false }), { mode: 0o600 });
    manifest[name] = docs.length;
  }
  fs.writeFileSync(path.join(dir, 'manifest.json'), JSON.stringify(manifest, null, 2));
  console.log('Backup written to', dir, manifest);
  await mongoose.disconnect();
})().catch(err => { console.error('Backup failed:', err.message); process.exit(1); });
