// Moves base64 profile photos to Cloudinary. Dry run by default:
//   node scripts/migrateAvatars.js            (only counts)
//   node scripts/migrateAvatars.js --apply    (uploads and updates; take a backup first)
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const mongoose = require('mongoose');
const User = require('../models/shared/userModel');
const storeAvatar = require('../utils/storeAvatar');

(async () => {
  const apply = process.argv.includes('--apply');
  if (apply && !process.env.CLOUDINARY_CLOUD_NAME) throw new Error('Cloudinary is not configured');
  await mongoose.connect(process.env.MONGODB_URI);
  const isData = { $regex: '^data:image/' };
  const users = await User.find({ $or: [{ avatar: isData }, { profileImage: isData }] }).select('avatar profileImage').lean();
  console.log(`${users.length} account(s) with base64 photos`);
  let failed = 0;
  for (const u of apply ? users : []) {
    try {
      const source = [u.avatar, u.profileImage].find(v => v?.startsWith('data:image/'));
      const url = await storeAvatar(source);
      await User.updateOne({ _id: u._id }, { avatar: url, profileImage: url });
    } catch (err) {
      failed++;
      console.error(`Failed for ${u._id}: ${err.message}`);
    }
  }
  if (apply) console.log(`Migrated ${users.length - failed}, failed ${failed}`);
  await mongoose.disconnect();
})().catch(err => { console.error(err.message); process.exit(1); });
