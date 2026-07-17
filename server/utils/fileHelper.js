const path = require('path');
const fs = require('fs');
const deleteOldImage = (imagePath, baseDir) => {
  if (!imagePath) return;
  const relativePath = imagePath.startsWith('/') ? imagePath.substring(1) : imagePath;
  const fullPath = path.join(baseDir, relativePath);
  if (fs.existsSync(fullPath)) {
    fs.unlinkSync(fullPath);
  }
};
module.exports = {
  deleteOldImage
};
