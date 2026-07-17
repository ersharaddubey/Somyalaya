const CategoryContent = require('../../models/admin/categoryContentModel');
exports.getCategoryContent = async (req, res) => {
  try {
    const key = req.params.key.toUpperCase().trim();
    const content = await CategoryContent.findOne({
      categoryKey: key
    });
    if (!content) return res.json({
      success: false,
      message: 'No data found, use fallback'
    });
    res.json({
      success: true,
      data: content
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      error: err.message
    });
  }
};
exports.upsertCategoryContent = async (req, res) => {
  try {
    const {
      categoryKey,
      atelier,
      title1,
      title2,
      desc
    } = req.body;
    const key = categoryKey.toUpperCase().trim();
    const updatedContent = await CategoryContent.findOneAndUpdate({
      categoryKey: key
    }, {
      atelier,
      title1,
      title2,
      desc
    }, {
      new: true,
      upsert: true
    });
    res.json({
      success: true,
      data: updatedContent
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      error: err.message
    });
  }
};
