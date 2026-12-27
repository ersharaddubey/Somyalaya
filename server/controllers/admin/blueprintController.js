const paginate = require('../../utils/paginate');
const Blueprint = require('../../models/admin/blueprintModel');
const {
  deleteOldImage,
  fileUrl
} = require('../../utils/fileHelper');
exports.getAllBlueprints = async (req, res) => {
  try {
    const blueprints = await paginate(req, res, Blueprint.find().sort({
      createdAt: -1
    }));
    res.status(200).json(blueprints);
  } catch (err) {
    res.status(500).json({
      error: err.message
    });
  }
};
exports.createBlueprint = async (req, res) => {
  try {
    const data = {
      ...req.body
    };
    if (req.file) data.image = fileUrl(req.file);
    const newBlueprint = new Blueprint(data);
    await newBlueprint.save();
    res.status(201).json(newBlueprint);
  } catch (err) {
    res.status(400).json({
      error: err.message
    });
  }
};
exports.updateBlueprint = async (req, res) => {
  try {
    const existing = await Blueprint.findById(req.params.id);
    if (!existing) return res.status(404).json({
      error: 'Blueprint not found'
    });
    const data = {
      ...req.body
    };
    if (req.file) {
      deleteOldImage(existing.image, __dirname + '/../../');
      data.image = fileUrl(req.file);
    }
    const updated = await Blueprint.findByIdAndUpdate(req.params.id, data, {
      new: true,
      runValidators: true
    });
    res.status(200).json(updated);
  } catch (err) {
    res.status(400).json({
      error: err.message
    });
  }
};
exports.deleteBlueprint = async (req, res) => {
  try {
    const deleted = await Blueprint.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({
      error: 'Blueprint not found'
    });
    deleteOldImage(deleted.image, __dirname + '/../../');
    res.status(200).json({
      message: 'Deleted successfully'
    });
  } catch (err) {
    res.status(500).json({
      error: err.message
    });
  }
};
