const path = require('path');
const fs = require('fs');

const isRemote = value => /^https?:\/\//.test(value || '');

const fileUrl = file => isRemote(file.path) ? file.path : `/uploads/${file.filename}`;

const deleteOldImage = (imagePath, baseDir) => {
  if (!imagePath) return;
  if (isRemote(imagePath)) {
    // Only delete assets this app uploaded.
    const match = imagePath.match(/res\.cloudinary\.com\/.+\/upload\/(?:v\d+\/)?(somyalaya\/.+)\.\w+$/);
    if (match) {
      require('../config/cloudinary').cloudinary.uploader.destroy(match[1])
        .catch(err => console.warn('Cloudinary delete failed:', err.message));
    }
    return;
  }
  const relativePath = imagePath.startsWith('/') ? imagePath.substring(1) : imagePath;
  const fullPath = path.join(baseDir, relativePath);
  if (fs.existsSync(fullPath)) fs.unlinkSync(fullPath);
};

module.exports = { deleteOldImage, fileUrl };
