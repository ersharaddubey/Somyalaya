const logSecurityEvent = (eventType, details) => {
  const timestamp = new Date().toISOString();
  console.warn(`🔒 [SECURITY] ${timestamp} | ${eventType} |`, JSON.stringify(details));
};
module.exports = {
  logSecurityEvent
};
