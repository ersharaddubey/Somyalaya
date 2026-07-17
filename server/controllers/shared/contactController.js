<<<<<<< HEAD
const ContactInquiry = require('../../models/shared/contactModel');

// POST /api/contact
exports.createInquiry = async (req, res) => {
  try {
    const { name, email, projectScope, budgetRange, designTheme, timeline, message } = req.body;

    if (!name || !email || !message) {
      return res.status(400).json({ message: 'Name, email aur message required hain.' });
    }

    const inquiry = await ContactInquiry.create({
      name,
      email,
      projectScope,
      budgetRange,
      designTheme,
      timeline,
      message
    });

    return res.status(201).json(inquiry);
  } catch (err) {
    console.error('createInquiry error:', err);
    return res.status(500).json({ message: 'Server error. Please try again.' });
  }
};

// GET /api/contact
exports.getInquiries = async (req, res) => {
  try {
    const inquiries = await ContactInquiry.find().sort({ createdAt: -1 });
    return res.status(200).json(inquiries);
  } catch (err) {
    console.error('getInquiries error:', err);
    return res.status(500).json({ message: 'Server error.' });
  }
};

// DELETE /api/contact/:id
exports.deleteInquiry = async (req, res) => {
  try {
    const deleted = await ContactInquiry.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Inquiry not found.' });
    }
    return res.status(200).json({ message: 'Deleted successfully.' });
  } catch (err) {
    console.error('deleteInquiry error:', err);
    return res.status(500).json({ message: 'Server error.' });
  }
};
=======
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
>>>>>>> 18e800abad944e043686af0d7e67cef228a154b6
