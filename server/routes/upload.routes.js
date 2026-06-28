const express = require('express');
const router = express.Router();
const { upload, cloudinary } = require('../config/cloudinary');

router.post('/single', upload.single('image'), (req, res) => {
  try {
    res.json({
      success: true,
      url: req.file.path,
      public_id: req.file.filename
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post('/multiple', upload.array('images', 5), (req, res) => {
  try {
    const files = req.files.map(file => ({
      url: file.path,
      public_id: file.filename
    }));
    res.json({ success: true, files });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.delete('/delete/:public_id', async (req, res) => {
  try {
    const public_id = req.params.public_id.replace(/__/g, '/');
    const result = await cloudinary.uploader.destroy(public_id);
    res.json({ success: true, result });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post('/fields', (req, res, next) => {
  const fieldNames = req.query.fields
    ? req.query.fields.split(',').map((f) => {
        const [name, max] = f.split(':');
        return { name, maxCount: parseInt(max) || 1 };
      })
    : [{ name: 'image', maxCount: 1 }];

  upload.fields(fieldNames)(req, res, (err) => {
    if (err) return next(err);
    try {
      const result = {};
      Object.keys(req.files).forEach((key) => {
        const files = req.files[key];
        result[key] =
          files.length === 1
            ? { url: files[0].path, public_id: files[0].filename }
            : files.map((f) => ({ url: f.path, public_id: f.filename }));
      });
      res.json({ success: true, result });
    } catch (e) {
      next(e);
    }
  });
});

module.exports = router;
