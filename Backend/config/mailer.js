const nodemailer = require("nodemailer");

let transporter = null;

// Initialize the transporter
const getTransporter = () => {
  if (transporter) return transporter;

  const isConfigured =
    process.env.SMTP_USER &&
    process.env.SMTP_PASS &&
    process.env.SMTP_PASS !== "your_16_character_app_password";

  if (isConfigured) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || "smtp.gmail.com",
      port: Number(process.env.SMTP_PORT) || 587,
      secure: Number(process.env.SMTP_PORT) === 465,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  } else {
    // Fallback stub for dev environment when SMTP credentials are not yet active
    transporter = {
      sendMail: async (mailOptions) => {
        console.log("-----------------------------------------");
        console.log("📨 [DEV EMAIL DISPATCHED via STUB]");
        console.log(`To: ${mailOptions.to}`);
        console.log(`Subject: ${mailOptions.subject}`);
        if (mailOptions.text) console.log(`Body: ${mailOptions.text}`);
        console.log("-----------------------------------------");
        return { messageId: "dev-stub-id-" + Date.now() };
      },
    };
  }

  return transporter;
};

// Generic email sender
const sendEmail = async ({ to, subject, html, text }) => {
  try {
    const transport = getTransporter();
    const info = await transport.sendMail({
      from: `"${process.env.SMTP_FROM_NAME || "Eventure"}" <${
        process.env.SMTP_FROM_EMAIL || process.env.SMTP_USER || "noreply@eventure.com"
      }>`,
      to,
      subject,
      text: text || "",
      html,
    });
    return { success: true, info };
  } catch (error) {
    console.error("❌ Email dispatch failed:", error.message);
    // In dev, don't crash the entire request if email fails
    return { success: false, error: error.message };
  }
};

module.exports = {
  sendEmail,
};

