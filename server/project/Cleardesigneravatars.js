const mongoose = require("mongoose");

// ─── CONFIG ───────────────────────────────────────────────────────────────
const MONGODB_URI = process.env.MONGODB_URI || "mongodb://localhost:27017/Somyalaya";
const DRY_RUN = false; // ⚠️ pehle true rakho, result dekho, phir false karke chalao
// ─────────────────────────────────────────────────────────────────────────

const PLACEHOLDER_DOMAINS = [
  "images.unsplash.com",
  "unsplash.com",
  "randomuser.me",
  "pravatar.cc",
  "i.pravatar.cc",
  "ui-avatars.com",
];

const userSchema = new mongoose.Schema(
  {
    name: { type: String },
    role: { type: String },
    profileImage: { type: String, default: "" },
  },
  { timestamps: true }
);

const User = mongoose.model("User", userSchema);

function log(msg) {
  process.stdout.write(`[${new Date().toLocaleTimeString()}] ${msg}\n`);
}

function isPlaceholderUrl(url) {
  if (!url) return false;
  return PLACEHOLDER_DOMAINS.some((domain) => url.includes(domain));
}

async function main() {
  log("MongoDB se connect ho raha hoon...");
  await mongoose.connect(MONGODB_URI);
  log("Connected ✓");

  log('Designers fetch kar raha hoon (role:"designer")...');
  const designers = await User.find({ role: "designer" })
    .select("_id name profileImage")
    .lean();
  log(`Total designers: ${designers.length}`);

  const toClear = designers.filter((d) => isPlaceholderUrl(d.profileImage));
  log(`Placeholder (Unsplash/stock) profileImage wale designers: ${toClear.length}`);

  if (toClear.length === 0) {
    log("Koi placeholder URL nahi mila. Kuch karne ki zarurat nahi.");
    await mongoose.disconnect();
    return;
  }

  log("Sample (pehle 5):");
  toClear.slice(0, 5).forEach((d) => log(`  ${d.name} → ${d.profileImage}`));

  if (DRY_RUN) {
    log("─────────────────────────────────────────");
    log("DRY_RUN = true hai, koi actual update nahi hua.");
    log(`${toClear.length} records update honge jab DRY_RUN = false karoge.`);
    log("─────────────────────────────────────────");
    await mongoose.disconnect();
    return;
  }

  log("Actual update chalu kar raha hoon...");
  const ids = toClear.map((d) => d._id);
  const result = await User.updateMany(
    { _id: { $in: ids } },
    { $set: { profileImage: "" } }
  );

  log("─────────────────────────────────────────");
  log(`✓ Cleared profileImage for: ${result.modifiedCount} designers`);
  log("Ab frontend mein yeh designers fallback initial-letter avatar dikhayenge");
  log("jab tak woh khud apna real photo upload nahi karte.");
  log("─────────────────────────────────────────");

  await mongoose.disconnect();
  log("Done! MongoDB disconnected.");
}

main().catch((err) => {
  console.error("Fatal error:", err);
  mongoose.disconnect();
  process.exit(1);
});