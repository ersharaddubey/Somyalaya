const nodemailer = require("nodemailer");
const transporter = nodemailer.createTransport({
  service: "gmail",
  connectionTimeout: 10000,
  greetingTimeout: 10000,
  socketTimeout: 20000,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_APP_PASSWORD
  }
});
const sendResetEmail = async (toEmail, resetToken) => {
  const resetUrl = `${process.env.CLIENT_URL || "http://localhost:5173"}/reset-password/${resetToken}`;
  await transporter.sendMail({
    from: `"Somyalaya" <${process.env.EMAIL_USER}>`,
    to: toEmail,
    subject: "Password Reset Request",
    html: `
      <p>Aapne password reset request kiya hai.</p>
      <p>Neeche diye link pe click karo (15 minute mein expire ho jayega):</p>
      <a href="${resetUrl}">${resetUrl}</a>
      <p>Agar aapne ye request nahi ki, is email ko ignore kar do.</p>
    `
  });
};
module.exports = {
  sendResetEmail
};
