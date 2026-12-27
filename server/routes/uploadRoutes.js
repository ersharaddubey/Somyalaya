const express = require('express');
const router = express.Router();
const multer = require('multer');
const { uploadLimiter } = require('../middleware/rateLimiterMiddleware');
const {
  upload,
  cloudinary
} = require('../config/cloudinary');
const {
  protect,
  isAdmin
} = require('../middleware/authMiddleware');
const handleMulterError = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        message: 'File 5MB se bada nahi ho sakta'
      });
    }
    return res.status(400).json({
      success: false,
      message: err.message
    });
  }
  if (err) {
    return res.status(400).json({
      success: false,
      message: err.message
    });
  }
  next();
};
router.post('/single', protect, uploadLimiter, (req, res, next) => {
  upload.single('image')(req, res, err => {
    if (err) return handleMulterError(err, req, res, next);
    if (!req.file) return res.status(400).json({
      success: false,
      message: 'Koi file nahi mili'
    });
    res.json({
      success: true,
      url: req.file.path,
      public_id: req.file.filename
    });
  });
});
router.post('/multiple', protect, uploadLimiter, (req, res, next) => {
  upload.array('images', 5)(req, res, err => {
    if (err) return handleMulterError(err, req, res, next);
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Koi files nahi mili'
      });
    }
    const files = req.files.map(file => ({
      url: file.path,
      public_id: file.filename
    }));
    res.json({
      success: true,
      files
    });
  });
});
router.delete('/delete/:public_id', protect, isAdmin, uploadLimiter, async (req, res) => {
  try {
    if (typeof req.params.public_id !== 'string' || req.params.public_id.length > 200) {
      return res.status(400).json({
        success: false,
        message: 'Invalid public_id'
      });
    }
    const public_id = req.params.public_id.replace(/__/g, '/');
    const result = await cloudinary.uploader.destroy(public_id);
    res.json({
      success: true,
      result
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
});
const ALLOWED_FIELD_CONFIGS = {
  portfolio: [{
    name: 'images',
    maxCount: 10
  }],
  profile: [{
    name: 'profileImage',
    maxCount: 1
  }, {
    name: 'coverImage',
    maxCount: 1
  }],
  default: [{
    name: 'image',
    maxCount: 1
  }]
};
router.post('/fields', protect, uploadLimiter, (req, res, next) => {
  const preset = typeof req.query.preset === 'string' ? req.query.preset : 'default';
  if (!ALLOWED_FIELD_CONFIGS[preset]) return res.status(400).json({ success: false, message: 'Invalid upload preset' });
  if (preset === 'portfolio' && !['admin', 'designer'].includes(req.user.role)) return res.status(403).json({ success: false, message: 'Portfolio uploads are restricted to designers and admins' });
  const fieldNames = ALLOWED_FIELD_CONFIGS[preset];
  upload.fields(fieldNames)(req, res, err => {
    if (err) return handleMulterError(err, req, res, next);
    try {
      const result = {};
      Object.keys(req.files || {}).forEach(key => {
        const files = req.files[key];
        result[key] = files.length === 1 ? {
          url: files[0].path,
          public_id: files[0].filename
        } : files.map(f => ({
          url: f.path,
          public_id: f.filename
        }));
      });
      res.json({
        success: true,
        result
      });
    } catch (e) {
      next(e);
    }
  });
});
module.exports = router;
