require("dotenv").config();
const mongoose = require("mongoose");

const KEEP_EMAIL = "designer@somyalaya.com";
const DRY_RUN = !process.argv.includes("--confirm");

const User = require("../models/shared/userModel");
const Project = require("../models/shared/projectModel");
const Appointment = require("../models/shared/appointmentModel");
const Invoice = require("../models/customer/invoiceModel");
const Payment = require("../models/shared/paymentModel");
const Message = require("../models/shared/messageModel");
const Quotation = require("../models/designer/quotationModel");
const LeadGeneration = require("../models/shared/leadGenerationModel");
const QuoteRequest = require("../models/customer/quoteRequestModel");
const ArchivedFaq = require("../models/shared/archivedFaqModel");

const archiveDesignerFaqs = async (designer) => {
  if (!designer || !designer.portfolio) return 0;
  const allFaqs = [];
  for (const portfolioItem of designer.portfolio) {
    for (const faq of portfolioItem.faqs || []) {
      if (faq.question && faq.answer) {
        allFaqs.push({
          question: faq.question,
          answer: faq.answer,
          designerId: ArchivedFaq.DEFAULT_DESIGNER_ID,
          designerEmail: ArchivedFaq.DEFAULT_DESIGNER_EMAIL,
          designerName: ArchivedFaq.DEFAULT_DESIGNER_NAME,
        });
      }
    }
  }
  if (allFaqs.length > 0 && !DRY_RUN) {
    try {
      // ordered: false se agar duplicate milega tab bhi baki inserts nahi rukenge
      await ArchivedFaq.insertMany(allFaqs, { ordered: false });
    } catch (bulkError) {
      // Code 11000 duplicate key error hai, ise catch karke skip karenge taaki script crash na ho
      if (bulkError.code !== 11000) {
        throw bulkError;
      }
    }
  }
  return allFaqs.length;
};

const run = async () => {
  const dbURI = process.env.MONGODB_URI;
  if (!dbURI) {
    console.error("❌ MONGODB_URI not found in .env file");
    process.exit(1);
  }
  await mongoose.connect(dbURI);
  console.log(`🔥 Connected to: ${mongoose.connection.name}`);
  console.log(DRY_RUN ? "🟡 DRY RUN — nothing will be deleted\n" : "🔴 LIVE RUN — deleting for real\n");

  const designers = await User.find({
    role: "designer",
    email: { $ne: KEEP_EMAIL },
  });

  if (designers.length === 0) {
    console.log("No designers found to delete (besides the kept one). Nothing to do.");
    await mongoose.disconnect();
    return;
  }

  console.log(`Found ${designers.length} designer(s) to delete:`);
  designers.forEach((d) => console.log(`  - ${d.name} <${d.email}> (${d._id})`));
  console.log("");

  const designerIds = designers.map((d) => d._id);

  // 1) Archive FAQs first, for every designer being deleted
  let totalFaqsArchived = 0;
  for (const designer of designers) {
    const count = await archiveDesignerFaqs(designer);
    totalFaqsArchived += count;
    if (count > 0) console.log(`  📦 ${designer.email}: ${count} FAQ(s) processed`);
  }
  console.log(`\nTotal FAQs processed for archiving: ${totalFaqsArchived}\n`);

  // 2) Find related Invoices first (needed to cascade-delete Payments tied to them)
  const invoicesToDelete = await Invoice.find({ designer: { $in: designerIds } }).select("_id");
  const invoiceIds = invoicesToDelete.map((i) => i._id);

  // 3) Find related Projects first (needed to cascade-delete Payments tied to them)
  const projectsToDelete = await Project.find({ designer: { $in: designerIds } }).select("_id");
  const projectIds = projectsToDelete.map((p) => p._id);

  const counts = {};

  counts.payments = await Payment.countDocuments({
    $or: [{ invoice: { $in: invoiceIds } }, { project: { $in: projectIds } }],
  });
  counts.invoices = invoiceIds.length;
  counts.projects = projectIds.length;
  counts.quotations = await Quotation.countDocuments({ designer: { $in: designerIds } });
  counts.appointments = await Appointment.countDocuments({ designer: { $in: designerIds } });
  counts.messages = await Message.countDocuments({
    $or: [{ senderId: { $in: designerIds } }, { receiverId: { $in: designerIds } }],
  });
  counts.leadsToUnassign = await LeadGeneration.countDocuments({ assignedDesigner: { $in: designerIds } });
  counts.quoteRequestsToUnassign = await QuoteRequest.countDocuments({ assignedDesigner: { $in: designerIds } });

  console.log("Will delete:");
  console.log(`  Payments:      ${counts.payments}`);
  console.log(`  Invoices:      ${counts.invoices}`);
  console.log(`  Projects:      ${counts.projects}`);
  console.log(`  Quotations:    ${counts.quotations}`);
  console.log(`  Appointments:  ${counts.appointments}`);
  console.log(`  Messages:      ${counts.messages}`);
  console.log(`  Designer users:${designers.length}`);
  console.log("\nWill unassign (kept as-is, only designer link removed):");
  console.log(`  Leads:         ${counts.leadsToUnassign}`);
  console.log(`  QuoteRequests: ${counts.quoteRequestsToUnassign}\n`);

  if (DRY_RUN) {
    console.log("Dry run complete. Re-run with --confirm to actually perform this deletion.");
    await mongoose.disconnect();
    return;
  }

  // ---- Actual deletion, in FK-safe order ----
  await Payment.deleteMany({
    $or: [{ invoice: { $in: invoiceIds } }, { project: { $in: projectIds } }],
  });
  await Invoice.deleteMany({ designer: { $in: designerIds } });
  await Quotation.deleteMany({ designer: { $in: designerIds } });
  await Appointment.deleteMany({ designer: { $in: designerIds } });
  await Project.deleteMany({ designer: { $in: designerIds } });
  await Message.deleteMany({
    $or: [{ senderId: { $in: designerIds } }, { receiverId: { $in: designerIds } }],
  });

  await LeadGeneration.updateMany(
    { assignedDesigner: { $in: designerIds } },
    { $set: { assignedDesigner: null, assignedAt: null, status: "new" } }
  );
  await QuoteRequest.updateMany(
    { assignedDesigner: { $in: designerIds } },
    { $set: { assignedDesigner: null, status: "pending" } }
  );

  await User.deleteMany({ _id: { $in: designerIds } });

  console.log("✅ Done. All dummy designers and their linked data removed. Unique FAQs preserved in ArchivedFaq.");
  await mongoose.disconnect();
};

run().catch((err) => {
  console.error("❌ Script failed:", err);
  process.exit(1);
});