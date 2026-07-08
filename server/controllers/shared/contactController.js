const Contact = require('../../models/shared/contactModel');
exports.getAllContacts = async (req, res) => {
  try {
    const leads = await Contact.find().sort({
      createdAt: -1
    });
    res.json(leads);
  } catch (err) {
    res.status(500).json({
      message: err.message
    });
  }
};
exports.createContact = async (req, res) => {
  try {
    const {
      name,
      email,
      phone,
      message
    } = req.body;
    if (!name || !email) return res.status(400).json({
      message: 'Name and email required'
    });
    const lead = new Contact({
      name,
      email,
      phone,
      message
    });
    await lead.save();
    res.status(201).json({
      message: 'Inquiry received',
      lead
    });
  } catch (err) {
    res.status(400).json({
      message: err.message
    });
  }
};
exports.deleteContact = async (req, res) => {
  try {
    await Contact.findByIdAndDelete(req.params.id);
    res.json({
      message: 'Lead deleted'
    });
  } catch (err) {
    res.status(500).json({
      message: err.message
    });
  }
};
