const crypto = require("crypto");
const LeadGeneration = require("../../models/shared/leadGenerationModel");
const User = require("../../models/shared/userModel");
const Project = require("../../models/shared/projectModel");
const QuoteRequest = require("../../models/customer/quoteRequestModel");
const ALLOWED_STATUSES = ["new", "contacted", "qualified", "converted", "rejected", "assigned"];
const buildDescription = lead => {
  const parts = [];
  if (lead.scope) parts.push(`Scope: ${lead.scope === 'new-home' ? 'Interiors for new home' : lead.scope === 'renovation' ? 'Renovation of existing home' : lead.scope}`);
  if (lead.package) parts.push(`Package: ${lead.package}`);
  if (lead.timeline) parts.push(`Timeline: ${lead.timeline}`);
  if (lead.rooms && lead.rooms.size > 0) {
    const roomList = Array.from(lead.rooms.entries()).map(([room, count]) => count > 1 ? `${room} x${count}` : room);
    parts.push(`Rooms: ${roomList.join(', ')}`);
  }
  if (lead.email) parts.push(`Email: ${lead.email}`);
  parts.push(`WhatsApp updates: ${lead.whatsapp ? 'Yes' : 'No'}`);
  parts.push(`Lead source: ${lead.source || 'Website'}`);
  return parts.join(' | ');
};
const createLead = async (req, res) => {
  try {
    const {
      city,
      propertyType,
      budget,
      timeline,
      scope,
      bhk,
      rooms,
      package: pkg,
      name,
      phone,
      email,
      whatsapp,
      source,
      type
    } = req.body;
    if (!name || !phone) return res.status(400).json({
      message: "Name aur phone required hai"
    });
    if (typeof name !== 'string' || typeof phone !== 'string') return res.status(400).json({
      message: "Invalid input"
    });
    const isCustomer = req.user && req.user.role === "customer";
    const lead = await LeadGeneration.create({
      city,
      propertyType,
      budget,
      timeline,
      scope,
      bhk,
      rooms,
      package: pkg,
      name: name.trim(),
      phone: phone.trim(),
      email: email ? email.toLowerCase().trim() : "",
      whatsapp,
      source: source || "Website",
      type: type || "lead-gen",
      customer: isCustomer ? req.user._id : null
    });
    let project = null;
    if (isCustomer) {
      project = await Project.create({
        name: `${propertyType || 'Project'} – ${req.user.name}`,
        description: buildDescription(lead),
        category: scope || "",
        budget: budget || "",
        requirements: "",
        phone: phone.trim(),
        email: email ? email.toLowerCase().trim() : "",
        city: city || "",
        propertyType: propertyType || "",
        timeline: timeline || "",
        whatsapp: !!whatsapp,
        source: source || "Website",
        customer: req.user._id,
        status: "pending"
      });
    }
    res.status(201).json({
      success: true,
      lead,
      project
    });
  } catch (err) {
    res.status(500).json({
      message: err.message
    });
  }
};
const getAllLeads = async (req, res) => {
  try {
    const {
      status,
      source,
      city
    } = req.query;
    const filter = {};
    if (status) {
      if (!ALLOWED_STATUSES.includes(status)) return res.status(400).json({
        message: "Invalid status filter"
      });
      filter.status = status;
    }
    if (source && typeof source === 'string') filter.source = source;
    if (city && typeof city === 'string') filter.city = city;
    const leads = await LeadGeneration.find(filter).populate("assignedDesigner", "name email _id").sort({
      createdAt: -1
    });
    res.json(leads);
  } catch (err) {
    console.error("Get Leads Error:", err);
    res.status(500).json({
      message: err.message
    });
  }
};
const getMyLeads = async (req, res) => {
  try {
    const leads = await LeadGeneration.find({
      customer: req.user._id
    }).populate("assignedDesigner", "name email _id").sort({
      createdAt: -1
    });
    res.json(leads);
  } catch (err) {
    console.error("Get My Leads Error:", err);
    res.status(500).json({
      message: err.message
    });
  }
};
const getLeadById = async (req, res) => {
  try {
    const lead = await LeadGeneration.findById(req.params.id);
    if (!lead) return res.status(404).json({
      message: "Lead nahi mila"
    });
    res.json(lead);
  } catch (err) {
    res.status(500).json({
      message: err.message
    });
  }
};
const updateLeadStatus = async (req, res) => {
  try {
    const {
      status
    } = req.body;
    if (!status || !ALLOWED_STATUSES.includes(status)) return res.status(400).json({
      message: `Valid status do: ${ALLOWED_STATUSES.join(', ')}`
    });
    const lead = await LeadGeneration.findByIdAndUpdate(req.params.id, {
      status
    }, {
      new: true
    });
    if (!lead) return res.status(404).json({
      message: "Lead nahi mila"
    });
    res.json({
      success: true,
      lead
    });
  } catch (err) {
    res.status(500).json({
      message: err.message
    });
  }
};
const deleteLead = async (req, res) => {
  try {
    await LeadGeneration.findByIdAndDelete(req.params.id);
    res.json({
      success: true,
      message: "Lead delete ho gaya"
    });
  } catch (err) {
    res.status(500).json({
      message: err.message
    });
  }
};
const convertLeadToProject = async (req, res) => {
  try {
    const lead = await LeadGeneration.findById(req.params.id);
    if (!lead) return res.status(404).json({
      message: "Lead nahi mila"
    });
    const orConditions = [{
      phone: lead.phone
    }];
    if (lead.email) orConditions.push({
      email: lead.email
    });
    let customer = await User.findOne({
      role: "customer",
      $or: orConditions
    });
    if (!customer) {
      const randomPassword = crypto.randomBytes(12).toString("hex");
      const email = lead.email && lead.email.trim() ? lead.email.trim() : `lead-${lead.phone}@placeholder.interiorvista.local`;
      customer = await User.create({
        name: lead.name,
        email,
        password: randomPassword,
        phone: lead.phone,
        city: lead.city || "",
        role: "customer"
      });
    }
    const projectName = `${lead.propertyType || 'Project'} – ${lead.name}`;
    const quoteRequest = await QuoteRequest.create({
      customer: customer._id,
      projectName,
      description: buildDescription(lead),
      budget: lead.budget || "",
      roomType: lead.propertyType || "",
      status: "pending"
    });
    await LeadGeneration.findByIdAndDelete(lead._id);
    const populated = await QuoteRequest.findById(quoteRequest._id).populate("customer", "name email phone city").populate("assignedDesigner", "name email phone city");
    res.json({
      success: true,
      message: "Lead converted to quote request",
      request: populated
    });
  } catch (err) {
    res.status(500).json({
      message: err.message
    });
  }
};
module.exports = {
  createLead,
  getAllLeads,
  getMyLeads,
  getLeadById,
  updateLeadStatus,
  deleteLead,
  convertLeadToProject
};
