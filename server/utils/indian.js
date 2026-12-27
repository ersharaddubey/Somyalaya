// An image counts as Indian when its own description or tags name India,
// an Indian city or state, or an Indian regional style.
const TERMS = [
  "india", "indian", "bharat",
  "delhi", "mumbai", "bombay", "bengaluru", "bangalore", "kolkata", "calcutta", "chennai", "madras", "hyderabad",
  "pune", "ahmedabad", "jaipur", "jodhpur", "udaipur", "jaisalmer", "lucknow", "varanasi", "agra", "amritsar",
  "chandigarh", "gurugram", "gurgaon", "noida", "faridabad", "sonipat", "rohtak", "indore", "bhopal", "surat",
  "kochi", "mysore", "mysuru", "shimla", "goa", "kerala", "rajasthan", "rajasthani", "gujarat", "gujarati",
  "punjab", "punjabi", "kashmir", "kashmiri", "bengal", "bengali", "chettinad", "haveli"
];
const PATTERN = new RegExp(`\\b(${TERMS.join("|")})\\b`, "i");
const isIndianText = (...parts) => {
  const text = parts.filter(Boolean).join(" ").replace(/(native )?american indian|west indian/gi, "");
  return PATTERN.test(text);
};
module.exports = { isIndianText };
