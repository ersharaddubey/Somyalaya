const logSecurityEvent = (eventType, details) => {
  const timestamp = new Date().toISOString();
  console.warn(`🔒 [SECURITY] ${timestamp} | ${eventType} |`, JSON.stringify(details, (key, value) => key === "email" ? String(value).replace(/^(.).*(@.*)$/, "$1***$2") : value));
};
module.exports = {
  logSecurityEvent
};
