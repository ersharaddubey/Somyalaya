// Dry run:  npm run restore -- backups/<timestamp>
// Restore:  npm run restore -- backups/<timestamp> --apply
// --apply REPLACES each collection found in the backup.
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
const { EJSON } = mongoose.mongo.BSON;

(async () => {
  const [dirArg, flag] = process.argv.slice(2);
  if (!dirArg) throw new Error('Pass the backup folder');
  const dir = path.resolve(dirArg);
  const manifest = JSON.parse(fs.readFileSync(path.join(dir, 'manifest.json')));
  // Parse and validate every file before touching the database.
  const data = Object.keys(manifest).map(name => {
    const parsed = EJSON.parse(fs.readFileSync(path.join(dir, `${name}.json`), 'utf8'), { relaxed: false });
    if (parsed.docs.length !== Number(manifest[name])) throw new Error(`Count mismatch in ${name}`);
    return { name, ...parsed };
  });
  console.log(manifest);
  if (flag !== '--apply') return console.log('Dry run only. Add --apply to restore.');
  if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is not set');
  await mongoose.connect(process.env.MONGODB_URI);
  for (const { name, docs, indexes } of data) {
    const col = mongoose.connection.db.collection(name);
    await col.deleteMany({});
    if (docs.length) await col.insertMany(docs);
    for (const { key, v, ns, ...options } of indexes) {
      if (options.name !== '_id_') await col.createIndex(key, options);
    }
    console.log('Restored', name, docs.length);
  }
  await mongoose.disconnect();
})().catch(err => { console.error('Restore failed:', err.message); process.exit(1); });
