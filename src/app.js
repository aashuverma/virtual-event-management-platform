const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const config = require("./config/config");
const authRoutes = require("./routes/auth.routes");
const eventRoutes = require("./routes/event.routes");
const registrationRoutes = require("./routes/registration.routes");
const { notFound, errorHandler } = require("./middleware/error.middleware");

const app = express();
app.use(helmet());
app.use(cors({ origin: config.corsOrigin }));
app.use(express.json({ limit: "1mb" }));

app.get("/health", (req, res) => {
  res
    .status(200)
    .json({ success: true, message: "Server is healthy", data: {} });
});

app.use("/", authRoutes);
app.use("/events", eventRoutes);
app.use("/", registrationRoutes);

app.use((error, req, res, next) => {
  if (error instanceof SyntaxError && error.status === 400 && "body" in error) {
    return res
      .status(400)
      .json({ success: false, message: "Invalid JSON payload" });
  }
  if (error.type === "entity.too.large") {
    return res
      .status(413)
      .json({ success: false, message: "Request payload is too large" });
  }
  next(error);
});

app.use(notFound);
app.use(errorHandler);

module.exports = app;
