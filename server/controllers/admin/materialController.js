const Material = require('../../models/admin/materialModel');
const {
  deleteOldImage
} = require('../../utils/fileHelper');
const getStagingMaterials = async (req, res) => {
  try {
    const materials = await Material.find({
      category: 'staging'
    }).sort({
      order: 1,
      createdAt: -1
    });
    res.json(materials);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
const getMaterialsBySubCategory = async (req, res) => {
  try {
    const {
      subCategory
    } = req.params;
    const query = {
      category: 'staging'
    };
    if (subCategory && subCategory !== 'ALL') query.subCategory = subCategory.toUpperCase().trim();
    const materials = await Material.find(query).sort({
      order: 1,
      createdAt: -1
    });
    res.json(materials);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
const createMaterial = async (req, res) => {
  try {
    const {
      title,
      subCategory,
      look,
      description
    } = req.body;
    if (!title || !title.trim()) return res.status(400).json({
      success: false,
      message: 'Title is required'
    });
    const material = new Material({
      category: 'staging',
      subCategory: (subCategory || '').toUpperCase().trim(),
      title: title.trim(),
      look: (look || '').trim(),
      description: (description || '').trim(),
      image: req.file ? `/uploads/${req.file.filename}` : '',
      date: new Date().toLocaleDateString('en-IN')
    });
    const saved = await material.save();
    res.status(201).json({
      success: true,
      data: saved
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
const updateMaterial = async (req, res) => {
  try {
    const {
      title,
      subCategory,
      look,
      description
    } = req.body;
    const existing = await Material.findById(req.params.id);
    if (!existing) return res.status(404).json({
      success: false,
      message: 'Material not found'
    });
    if (title) existing.title = title.trim();
    if (subCategory) existing.subCategory = subCategory.toUpperCase().trim();
    if (look !== undefined) existing.look = look.trim();
    if (description !== undefined) existing.description = description.trim();
    if (req.file) {
      deleteOldImage(existing.image, __dirname + '/../../');
      existing.image = `/uploads/${req.file.filename}`;
    }
    const updated = await existing.save();
    res.json({
      success: true,
      data: updated
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
const deleteMaterial = async (req, res) => {
  try {
    const material = await Material.findById(req.params.id);
    if (!material) return res.status(404).json({
      success: false,
      message: 'Not found'
    });
    deleteOldImage(material.image, __dirname + '/../../');
    await Material.findByIdAndDelete(req.params.id);
    res.json({
      success: true,
      message: 'Material deleted'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
module.exports = {
  getStagingMaterials,
  getMaterialsBySubCategory,
  createMaterial,
  updateMaterial,
  deleteMaterial
};
