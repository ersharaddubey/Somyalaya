const router = require("express").Router();
const {
  protect,
  isAdmin
} = require("../../middleware/authMiddleware");
const {
  getAllProjects,
  assignDesigner,
  updateProjectStatus,
  approveDesignLink,
  rejectDesignLink,
  getDesigners,
  createProjectFromLead,
  deleteProject,
  updateProjectImages
} = require("../../controllers/shared/projectController");
router.get("/", protect, isAdmin, getAllProjects);
router.get("/designers", protect, isAdmin, getDesigners);
router.post("/from-lead", protect, isAdmin, createProjectFromLead);
router.put("/:id/assign", protect, isAdmin, assignDesigner);
router.put("/:id/status", protect, isAdmin, updateProjectStatus);
router.patch("/:id/design-link/approve", protect, isAdmin, approveDesignLink);
router.patch("/:id/design-link/reject", protect, isAdmin, rejectDesignLink);
router.put("/:id/images", protect, isAdmin, updateProjectImages);
router.delete("/:id", protect, isAdmin, deleteProject);
module.exports = router;