// server/utils/safeRegex.js
function escapeRegex(str = "") {
  return String(str).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Length cap bhi lagao taaki bada input regex engine ko slow na kare
function buildSafeRegex(userInput, flags = "i") {
  const safe = escapeRegex(String(userInput).slice(0, 100));
  return new RegExp(safe, flags);
}

module.exports = { escapeRegex, buildSafeRegex };