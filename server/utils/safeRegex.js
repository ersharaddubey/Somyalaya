function escapeRegex(str = "") {
  return String(str).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
function buildSafeRegex(userInput, flags = "i") {
  const safe = escapeRegex(String(userInput).slice(0, 100));
  return new RegExp(safe, flags);
}
module.exports = {
  escapeRegex,
  buildSafeRegex
};
