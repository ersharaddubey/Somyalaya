✅ Somyalaya — Security Features (Complete List)

NoSQL injection protection
Clickjacking protection (Helmet frameguard + CSP frameAncestors)
Replay attack protection
ReDoS (Regex DoS) protection
HTTP Param Pollution (HPP) protection
Body size limit (10kb cap)
CORS whitelist (specific origins only)
JWT-based auth with role middleware (isCustomer/isDesigner/isAdmin)
JWT refresh token flow (15min access + 30 din refresh)
Refresh token rotation (naya refresh token har baar issue hota hai)
File upload validation (mime + extension whitelist, size cap)
.env leak check (Git history clean)
npm audit fix (0 vulnerabilities, dono client + server)
HSTS header (HTTPS enforcement)
Security headers (CSP, X-Frame-Options, X-Content-Type-Options, Referrer-Policy — sab verified)
Rate limiting — Login/Register
Rate limiting — Password Reset
Rate limiting — Lead Submission
Forgot/Reset Password flow (email-based, Nodemailer se end-to-end tested)
Account lockout (5 galat attempts → 15 min lock)
Password strength validation (8+ chars, uppercase + lowercase + number)
Sensitive data log hygiene (verified — koi password/token console mein leak nahi ho raha)