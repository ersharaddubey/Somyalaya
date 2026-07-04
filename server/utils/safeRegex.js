// server/utils/safeRegex.js
function escapeRegex(str = "") {
  return String(str).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Also cap the length so a large input can't slow down the regex engine
function buildSafeRegex(userInput, flags = "i") {
  const safe = escapeRegex(String(userInput).slice(0, 100));
  return new RegExp(safe, flags);
}

module.exports = { escapeRegex, buildSafeRegex };