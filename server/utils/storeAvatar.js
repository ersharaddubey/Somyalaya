const { cloudinary } = require('../config/cloudinary');

// Profile photos arrive as base64. Keep only a CDN URL in the database.
module.exports = async function storeAvatar(value) {
  if (typeof value !== 'string' || !value.startsWith('data:image/') || !process.env.CLOUDINARY_CLOUD_NAME) return value;
  const result = await cloudinary.uploader.upload(value, {
    folder: 'interiorvista/avatars',
    allowed_formats: ['jpg', 'jpeg', 'png', 'webp'],
    transformation: [{ width: 600, height: 600, crop: 'limit', quality: 'auto' }]
  });
  return result.secure_url;
};
