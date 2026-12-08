require("dotenv").config({ quiet: true });

const jwtSecret = process.env.JWT_SECRET;

if (process.env.NODE_ENV === "production" && !jwtSecret) {
  throw new Error("JWT_SECRET is required in production");
}

module.exports = {
  port: process.env.PORT || 3000,
  jwtSecret: jwtSecret || "development-only-change-me",
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "1h",
  corsOrigin: process.env.CORS_ORIGIN || "*",
  smtp: {
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === "true",
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
    from: process.env.EMAIL_FROM || "Virtual Events <no-reply@example.com>",
  },
};
