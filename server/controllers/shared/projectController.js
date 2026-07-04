const Project = require("../../models/shared/Project");
const User = require("../../models/shared/User");
const QuoteRequest = require("../../models/customer/QuoteRequest");

const getAllProjects = async (req, res) => {
  try {
    const projects = await Project.find().populate("customer", "name email phone").populate("designer", "name email").populate("quoteRequest").sort({ createdAt: -1 });
    res.json(projects);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

const assignDesigner = async (req, res) => {
  try {
    const { designerId } = req.body;
    const project = await Project.findByIdAndUpdate(req.params.id, { designer: designerId, status: "in-progress" }, { new: true }).populate("designer", "name email");
    if (!project) return res.status(404).json({ message: "Project nahi mila" });
    res.json(project);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

const updateProjectStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const project = await Project.findByIdAndUpdate(req.params.id, { status }, { new: true });
    if (!project) return res.status(404).json({ message: "Project nahi mila" });
    res.json(project);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

const getDesigners = async (req, res) => {
  try {
    const designers = await User.find({ role: "designer" }).select("name email");
    res.json(designers);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

const getDesignerProjects = async (req, res) => {
  try {
    const projects = await Project.find({ designer: req.user._id }).populate("customer", "name email").sort({ createdAt: -1 });
    res.json(projects);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

const deleteProject = async (req, res) => {
  try {
    const project = await Project.findByIdAndDelete(req.params.id);
    if (!project) return res.status(404).json({ message: "Project not found" });
    res.json({ message: "Project deleted successfully" });
  } catch (error) { res.status(500).json({ message: "Server error" }); }
};

const createProjectFromLead = async (req, res) => {
  try {
    const { quoteId } = req.body;
    const quote = await QuoteRequest.findById(quoteId);
    if (!quote) return res.status(404).json({ message: "Quote nahi mila" });
    let customer = await User.findOne({ email: quote.email });
    if (!customer) {
      customer = await User.create({ name: quote.name || "Guest", email: quote.email || `guest_${quoteId}@Somyalaya.com`, phone: quote.phone || "", role: "customer", password: require('crypto').randomBytes(12).toString('hex') });
    }
    const project = await Project.create({ name: quote.name || "Project", description: quote.message || "", category: quote.propertyType || "Residential", phone: quote.phone || "", email: quote.email || "", city: quote.city || "", propertyType: quote.propertyType || "", budget: quote.budget || "", timeline: quote.timeline || "", services: quote.services || "", message: quote.message || "", source: quote.source || "Website", whatsapp: quote.whatsapp || false, status: "pending", customer: customer._id, quoteRequest: quote._id });
    await project.populate("customer", "name email phone");
    res.status(201).json(project);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

const updateProjectImages = async (req, res) => {
  try {
    const { images } = req.body;
    const project = await Project.findByIdAndUpdate(
      req.params.id,
      { images },
      { new: true }
    );
    if (!project) return res.status(404).json({ message: "Project not found" });
    res.json({ message: "Images updated", images: project.images });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

module.exports = { getAllProjects, assignDesigner, updateProjectStatus, getDesigners, getDesignerProjects, createProjectFromLead, deleteProject, updateProjectImages };
