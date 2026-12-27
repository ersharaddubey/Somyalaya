const User = require("../../models/shared/userModel");
const Project = require("../../models/shared/projectModel");
const Appointment = require("../../models/shared/appointmentModel");
const Payment = require("../../models/shared/paymentModel");
const Message = require("../../models/shared/messageModel");
const Quotation = require("../../models/designer/quotationModel");
const LeadGeneration = require("../../models/shared/leadGenerationModel");
const getDashboard = async (req, res) => {
  try {
    const customerId = req.user._id;
    const [activeProjects, pendingQuotations, upcomingAppointments, payments, recentProjects] = await Promise.all([Project.countDocuments({
      customer: customerId,
      status: {
        $in: ["pending", "in-progress"]
      }
    }), Quotation.countDocuments({
      customer: customerId,
      status: "pending"
    }), Appointment.countDocuments({
      customer: customerId,
      status: {
        $in: ["pending", "confirmed"]
      }
    }), Payment.find({
      customer: customerId,
      status: "paid"
    }), Project.find({
      customer: customerId
    }).sort({
      createdAt: -1
    }).limit(5).populate("designer", "name")]);
    const totalPayments = payments.reduce((sum, p) => sum + p.amount, 0);
    res.json({
      stats: {
        activeProjects,
        pendingQuotations,
        upcomingAppointments,
        totalPayments
      },
      recentProjects
    });
  } catch (err) {
    res.status(500).json({
      message: err.message
    });
  }
};
const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select("-password");
    if (!user) return res.status(404).json({
      message: "User nahi mila"
    });
    res.json(user);
  } catch (err) {
    res.status(500).json({
      message: err.message
    });
  }
};
const updateProfile = async (req, res) => {
  try {
    const {
      name,
      phone,
      address,
      city,
      profileImage,
      profileImageId,
      coverImage,
      coverImageId
    } = req.body;
    const user = await User.findByIdAndUpdate(req.user._id, {
      name,
      phone,
      address,
      city,
      profileImage,
      profileImageId,
      coverImage,
      coverImageId
    }, {
      new: true,
      runValidators: true
    }).select("-password");
    res.json(user);
  } catch (err) {
    res.status(500).json({
      message: err.message
    });
  }
};
const getProjects = async (req, res) => {
  try {
    const projects = await Project.find({
      customer: req.user._id
    }).sort({
      createdAt: -1
    }).populate("designer", "name email");
    res.json(projects);
  } catch (err) {
    res.status(500).json({
      message: err.message
    });
  }
};
const createProject = async (req, res) => {
  try {
    const {
      name,
      description,
      category,
      budget,
      deadline,
      requirements
    } = req.body;
    if (!name || !description) return res.status(400).json({
      message: "Name aur description zaroori hai"
    });
    const project = await Project.create({
      name,
      description,
      category,
      budget,
      deadline,
      requirements,
      customer: req.user._id
    });
    await LeadGeneration.create({
      city: req.user.city || "",
      propertyType: category || "",
      budget: budget || "",
      timeline: deadline ? String(deadline) : "",
      scope: category || "",
      name: req.user.name,
      phone: req.user.phone || "",
      email: req.user.email || "",
      source: "Customer Dashboard",
      type: "lead-gen",
      customer: req.user._id
    });
    res.status(201).json(project);
  } catch (err) {
    res.status(500).json({
      message: err.message
    });
  }
};
const respondToDesignLink = async (req, res) => {
  try {
    const {
      id,
      action
    } = req.params;
    const {
      reason
    } = req.body || {};
    if (!["approve", "reject"].includes(action)) return res.status(400).json({
      message: "Action sirf approve ya reject ho sakta hai"
    });
    if (action === "reject" && (!reason || !reason.trim())) {
      return res.status(400).json({
        message: "You must give a reason to reject"
      });
    }
    const project = await Project.findOne({
      _id: id,
      customer: req.user._id
    });
    if (!project) return res.status(404).json({
      message: "Project nahi mila"
    });
    if (project.designLinkStatus !== "approved") {
      return res.status(400).json({
        message: "Abhi koi design link aapke response ke liye ready nahi hai"
      });
    }
    project.customerDesignDecision = action === "approve" ? "approved" : "rejected";
    project.customerDesignRespondedAt = new Date();
    project.customerDesignRejectReason = action === "reject" ? reason.trim() : "";

    // 🔥 Automatic status change: admin ko manually status badalne ki zaroorat nahi.
    // Customer approve kare to project apne aap "completed" ho jata hai,
    // reject kare to designer dobara kaam kar raha hota hai isliye "in-progress" rehta hai.
    if (action === "approve") {
      project.status = "completed";
    } else if (project.status === "pending") {
      project.status = "in-progress";
    }

    await project.save();
    res.json({
      message: action === "approve" ? "Design approve kar diya!" : "Design reject kar diya",
      project
    });
  } catch (err) {
    res.status(500).json({
      message: err.message
    });
  }
};
const getAppointments = async (req, res) => {
  try {
    const appointments = await Appointment.find({
      customer: req.user._id
    }).sort({
      date: -1
    }).populate("designer", "name email");
    res.json(appointments);
  } catch (err) {
    res.status(500).json({
      message: err.message
    });
  }
};
const createAppointment = async (req, res) => {
  try {
    const {
      designerId,
      date,
      time,
      note
    } = req.body;
    if (!designerId || !date || !time) return res.status(400).json({
      message: "Designer, date aur time zaroori hai"
    });
    const appointment = await Appointment.create({
      customer: req.user._id,
      designer: designerId,
      date,
      time,
      note
    });
    const populated = await appointment.populate("designer", "name email");
    res.status(201).json(populated);
  } catch (err) {
    res.status(500).json({
      message: err.message
    });
  }
};
const deleteAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.findOneAndDelete({
      _id: req.params.id,
      customer: req.user._id
    });
    if (!appointment) return res.status(404).json({
      message: "Appointment nahi mili"
    });
    res.json({
      message: "Appointment delete ho gayi"
    });
  } catch (err) {
    res.status(500).json({
      message: err.message
    });
  }
};
const getQuotations = async (req, res) => {
  try {
    const quotations = await Quotation.find({
      customer: req.user._id
    }).sort({
      createdAt: -1
    }).populate("designer", "name email");
    res.json(quotations);
  } catch (err) {
    res.status(500).json({
      message: err.message
    });
  }
};
const respondToQuotation = async (req, res) => {
  try {
    const {
      id,
      action
    } = req.params;
    if (!["accept", "reject"].includes(action)) return res.status(400).json({
      message: "Action sirf accept ya reject ho sakta hai"
    });
    const status = action === "accept" ? "accepted" : "rejected";
    const quotation = await Quotation.findOneAndUpdate({
      _id: id,
      customer: req.user._id
    }, {
      status
    }, {
      new: true
    }).populate("designer", "name email");
    if (!quotation) return res.status(404).json({
      message: "Quotation nahi mili"
    });
    res.json(quotation);
  } catch (err) {
    res.status(500).json({
      message: err.message
    });
  }
};
const getPayments = async (req, res) => {
  try {
    const payments = await Payment.find({
      customer: req.user._id,
      status: "paid"
    }).sort({
      createdAt: -1
    });
    res.json(payments);
  } catch (err) {
    res.status(500).json({
      message: err.message
    });
  }
};
const getPendingPayments = async (req, res) => {
  try {
    const payments = await Payment.find({
      customer: req.user._id,
      status: "pending"
    }).sort({
      createdAt: -1
    });
    res.json(payments);
  } catch (err) {
    res.status(500).json({
      message: err.message
    });
  }
};
const createRazorpayOrder = async (req, res) => {
  try {
    // The amount comes from our record, never from the browser.
    const { paymentId } = req.body;
    const payment = require("mongoose").isValidObjectId(paymentId) && await Payment.findOne({
      _id: paymentId,
      customer: req.user._id,
      status: "pending"
    });
    if (!payment || !(payment.amount > 0)) return res.status(404).json({
      message: "Pending payment nahi mili"
    });
    const Razorpay = require("razorpay");
    const razorpay = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET
    });
    const order = await razorpay.orders.create({
      amount: Math.round(payment.amount * 100),
      currency: "INR",
      receipt: `pay_${payment._id}`
    });
    payment.razorpayOrderId = order.id;
    await payment.save();
    res.json(order);
  } catch (err) {
    res.status(500).json({
      message: err.message
    });
  }
};
const verifyPayment = async (req, res) => {
  try {
    const crypto = require("crypto");
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      paymentId
    } = req.body;
    if ([razorpay_order_id, razorpay_payment_id, razorpay_signature, paymentId].some(v => typeof v !== "string" || !v)) return res.status(400).json({
      message: "Saari payment details do"
    });
    const expectedSign = crypto.createHmac("sha256", process.env.RAZORPAY_KEY_SECRET).update(`${razorpay_order_id}|${razorpay_payment_id}`).digest("hex");
    if (expectedSign !== razorpay_signature) return res.status(400).json({
      message: "Invalid signature"
    });
    // Only the record this order was created for can be marked paid.
    const paid = require("mongoose").isValidObjectId(paymentId) && await Payment.findOneAndUpdate({
      _id: paymentId,
      customer: req.user._id,
      razorpayOrderId: razorpay_order_id,
      status: "pending"
    }, {
      status: "paid",
      razorpayPaymentId: razorpay_payment_id,
      paidAt: new Date()
    });
    if (!paid) return res.status(400).json({
      message: "Ye order is payment ka nahi hai"
    });
    res.json({
      message: "Payment successfully verified!"
    });
  } catch (err) {
    res.status(500).json({
      message: err.message
    });
  }
};
const getChatDesigners = async (req, res) => {
  try {
    const projects = await Project.find({
      customer: req.user._id,
      designer: {
        $ne: null
      }
    }).populate("designer", "name email avatar");
    const designerMap = {};
    projects.forEach(p => {
      if (p.designer) designerMap[p.designer._id] = p.designer;
    });
    res.json(Object.values(designerMap));
  } catch (err) {
    res.status(500).json({
      message: err.message
    });
  }
};
const getChatMessages = async (req, res) => {
  try {
    const {
      designerId
    } = req.params;
    const roomId = [req.user._id.toString(), designerId].sort().join("_");
    const messages = await Message.find({
      roomId
    }).sort({
      createdAt: 1
    });
    res.json(messages);
  } catch (err) {
    res.status(500).json({
      message: err.message
    });
  }
};
const getDesignersList = async (req, res) => {
  try {
    const designers = await User.find({
      role: "designer",
      isActive: true
    }).select("name email avatar");
    res.json(designers);
  } catch (err) {
    res.status(500).json({
      message: err.message
    });
  }
};
module.exports = {
  getDashboard,
  getProfile,
  updateProfile,
  getProjects,
  createProject,
  respondToDesignLink,
  getAppointments,
  createAppointment,
  deleteAppointment,
  getQuotations,
  respondToQuotation,
  getPayments,
  getPendingPayments,
  createRazorpayOrder,
  verifyPayment,
  getChatDesigners,
  getChatMessages,
  getDesignersList
};