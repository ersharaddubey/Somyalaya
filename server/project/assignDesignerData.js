/**
 * assignDesignerData.js
 *
 * Kya karta hai:
 *  - MongoDB se role:"designer" wale 1000 users fetch karta hai
 *  - designers_10000.json se portfolio data padhta hai
 *  - Har designer ko exactly 10 portfolio projects assign karta hai
 *  - specialty, signatureStyle, socials, skills, headline bhi update karta hai
 *  - name, email, password, phone ko KABHI touch nahi karta
 */

const mongoose = require("mongoose");
const fs = require("fs");
const path = require("path");

// ─── CONFIG — apni values yahan daalo ────────────────────────────────────────
const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/Somyalaya";
const JSON_FILE = path.join(__dirname, "designers_10000.json");
const PORTFOLIOS_PER_DESIGNER = 10;
const BATCH_SIZE = 50; // kitne designers ek saath update hon
// ─────────────────────────────────────────────────────────────────────────────

// Inline schema (aapke User model ki copy — password hook skip karne ke liye)
const userSchema = new mongoose.Schema(
  {
    name:           { type: String },
    email:          { type: String },
    password:       { type: String },
    phone:          { type: String },
    role:           { type: String },
    bio:            { type: String, default: "" },
    experience:     { type: String, default: "" },
    headline:       { type: String, default: "" },
    skills:         [{ type: String }],
    signatureStyle: { type: String, default: "" },
    specialization: { type: String, default: "" },
    socials:        { type: Map, of: String, default: {} },
    profileImage:   { type: String, default: "" },
    coverImage:     { type: String, default: "" },
    portfolio: [
      {
        title:       { type: String },
        description: { type: String },
        galleryUrls: [{ type: String }],
        category:    { type: String },
        subCategory: { type: String },
        services:    { type: String },
        isFeatured:  { type: Boolean },
        faqs: [
          {
            question:   { type: String },
            answer:     { type: String },
            isApproved: { type: Boolean, default: false },
          },
        ],
      },
    ],
  },
  { timestamps: true }
);

const User = mongoose.model("User", userSchema);

// ─── HELPERS ─────────────────────────────────────────────────────────────────

function log(msg) {
  process.stdout.write(`[${new Date().toLocaleTimeString()}] ${msg}\n`);
}

function extractPortfolios(designerRecord) {
  // designers_10000.json ke ek record se portfolio array nikaalte hain
  const portfolio = designerRecord.portfolio || [];
  return portfolio.map((p) => ({
    title:       p.title       || "",
    description: p.description || "",
    galleryUrls: Array.isArray(p.galleryUrls) ? p.galleryUrls : [],
    category:    p.category    || "",
    subCategory: p.subCategory || "",
    services:    p.services    || "",
    isFeatured:  p.isFeatured  || false,
    faqs: (p.faqs || []).map((f) => ({
      question:   f.question || "",
      answer:     f.answer   || "",
      isApproved: false,
    })),
  }));
}

function extractDesignerMeta(designerRecord) {
  return {
    specialization: designerRecord.specialty        || "",
    signatureStyle: designerRecord.stylePreference  || "",
    skills:         designerRecord.featuredServices || [],
    socials:        designerRecord.socials          || {},
    // bio & experience sirf tab update honge jab existing user ka empty ho
    bio:            designerRecord.bio              || "",
    experience:     String(designerRecord.experience || ""),
    headline:       `${designerRecord.specialty || "Interior Designer"} — ${designerRecord.stylePreference || ""}`,
    profileImage:   designerRecord.profileImage     || "",
  };
}

// ─── MAIN ─────────────────────────────────────────────────────────────────────

async function main() {
  // 1. Connect
  log("MongoDB se connect ho raha hoon...");
  await mongoose.connect(MONGO_URI);
  log("Connected ✓");

  // 2. 10k JSON load karo
  log("designers_10000.json padh raha hoon...");
  const raw = fs.readFileSync(JSON_FILE, "utf8");
  const allDesignerData = JSON.parse(raw);
  log(`JSON records loaded: ${allDesignerData.length}`);

  // 3. DB se designers fetch karo
  log('DB se role:"designer" users fetch kar raha hoon...');
  const designers = await User.find({ role: "designer" })
    .select("_id name email bio experience")
    .lean();
  log(`Designers found in DB: ${designers.length}`);

  if (designers.length === 0) {
    log("ERROR: Koi designer nahi mila DB mein. role:'designer' check karo.");
    process.exit(1);
  }

  // 4. Sanity check
  const needed = designers.length * PORTFOLIOS_PER_DESIGNER;
  log(`Needed portfolio slots: ${needed} (${designers.length} designers × ${PORTFOLIOS_PER_DESIGNER})`);
  log(`Available JSON records: ${allDesignerData.length}`);

  if (allDesignerData.length < needed) {
    log(`WARNING: JSON mein sirf ${allDesignerData.length} records hain, ${needed} chahiye the.`);
    log("Jo available hain unhe round-robin se distribute karenge.");
  }

  // 5. 10k JSON records ko designer-chunks mein baanto
  // Har chunk mein PORTFOLIOS_PER_DESIGNER records honge
  // Round-robin agar JSON records kam hon
  const getJsonRecord = (idx) => allDesignerData[idx % allDesignerData.length];

  // 6. Batch update
  log(`Update shuru — batch size: ${BATCH_SIZE}`);
  let updated = 0;
  let failed  = 0;

  for (let i = 0; i < designers.length; i += BATCH_SIZE) {
    const batch = designers.slice(i, i + BATCH_SIZE);

    const bulkOps = batch.map((designer, batchIdx) => {
      const globalIdx = i + batchIdx;

      // Is designer ke liye PORTFOLIOS_PER_DESIGNER JSON records
      const portfolioProjects = [];
      for (let p = 0; p < PORTFOLIOS_PER_DESIGNER; p++) {
        const jsonRecord = getJsonRecord(globalIdx * PORTFOLIOS_PER_DESIGNER + p);
        const projects   = extractPortfolios(jsonRecord);
        // Har JSON record mein 3-8 projects hote hain — pehla lo
        if (projects.length > 0) {
          portfolioProjects.push(projects[0]);
        }
      }

      // Meta ek hi JSON record se (designer ka "profile" data)
      const metaRecord = getJsonRecord(globalIdx);
      const meta       = extractDesignerMeta(metaRecord);

      // Update object — sirf wahi fields jo humein update karni hain
      const updateFields = {
        specialization: meta.specialization,
        signatureStyle: meta.signatureStyle,
        skills:         meta.skills,
        socials:        meta.socials,
        headline:       meta.headline,
        portfolio:      portfolioProjects,
      };

      // bio aur experience sirf tab update karo jab existing user ka empty ho
      if (!designer.bio || designer.bio.trim() === "") {
        updateFields.bio = meta.bio;
      }
      if (!designer.experience || designer.experience.trim() === "") {
        updateFields.experience = meta.experience;
      }

      // profileImage sirf tab update karo jab empty ho
      if (!designer.profileImage || designer.profileImage.trim() === "") {
        updateFields.profileImage = meta.profileImage;
      }

      return {
        updateOne: {
          filter: { _id: designer._id },
          update: { $set: updateFields },
        },
      };
    });

    try {
      const result = await User.bulkWrite(bulkOps, { ordered: false });
      updated += result.modifiedCount;
      log(
        `Batch ${Math.floor(i / BATCH_SIZE) + 1}: ${result.modifiedCount} updated | Total so far: ${updated}/${designers.length}`
      );
    } catch (err) {
      failed += batch.length;
      log(`Batch error: ${err.message}`);
    }
  }

  // 7. Summary
  log("─────────────────────────────────────────");
  log(`✓ Successfully updated : ${updated}`);
  log(`✗ Failed               : ${failed}`);
  log(`Total designers        : ${designers.length}`);
  log(`Portfolio per designer : ${PORTFOLIOS_PER_DESIGNER}`);
  log("─────────────────────────────────────────");

  // 8. Verify — ek sample dekho
  const sample = await User.findOne({ role: "designer" })
    .select("name specialization signatureStyle skills portfolio")
    .lean();
  if (sample) {
    log(`Sample check — ${sample.name}:`);
    log(`  specialization : ${sample.specialization}`);
    log(`  signatureStyle : ${sample.signatureStyle}`);
    log(`  skills count   : ${sample.skills?.length}`);
    log(`  portfolio count: ${sample.portfolio?.length}`);
    log(`  first project  : ${sample.portfolio?.[0]?.title}`);
    log(`  FAQs in proj 1 : ${sample.portfolio?.[0]?.faqs?.length}`);
  }

  await mongoose.disconnect();
  log("Done! MongoDB disconnected.");
}

main().catch((err) => {
  console.error("Fatal error:", err);
  mongoose.disconnect();
  process.exit(1);
});