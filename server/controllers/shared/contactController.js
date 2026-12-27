const paginate = require('../../utils/paginate');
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
    const inquiries = await paginate(req, res, ContactInquiry.find().sort({ createdAt: -1 }));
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