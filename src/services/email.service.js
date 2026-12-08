const nodemailer = require("nodemailer");
const config = require("../config/config");

let transporter;

const hasSmtpConfig = () =>
  Boolean(config.smtp.host && config.smtp.user && config.smtp.pass);

if (hasSmtpConfig()) {
  transporter = nodemailer.createTransport({
    host: config.smtp.host,
    port: config.smtp.port,
    secure: config.smtp.secure,
    auth: { user: config.smtp.user, pass: config.smtp.pass },
  });
} else {
  transporter = nodemailer.createTransport({ jsonTransport: true });
}

const escapeHtml = (value) =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");

const sendRegistrationEmail = async (recipient, event) => {
  try {
    const title = escapeHtml(event.title);
    const date = escapeHtml(event.date);
    const time = escapeHtml(event.time);
    const location = escapeHtml(event.location);

    await transporter.sendMail({
      from: config.smtp.from,
      to: recipient.email,
      subject: `Registration confirmed: ${event.title}`,
      text: `You are registered for ${event.title}.\nDate: ${event.date}\nTime: ${event.time}\nLocation: ${event.location}`,
      html: `<p>You are registered for <strong>${title}</strong>.</p><p>Date: ${date}<br>Time: ${time}<br>Location: ${location}</p>`,
    });
  } catch (error) {
    console.error("Registration email could not be sent:", error.message);
  }
};

module.exports = { sendRegistrationEmail, hasSmtpConfig };
