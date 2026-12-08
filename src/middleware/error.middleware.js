const notFound = (req, res) => {
  res.status(404).json({ success: false, message: "Route not found" });
};

const errorHandler = (error, req, res, next) => {
  if (process.env.NODE_ENV !== "test") {
    console.error(error.message);
  }

  const statusCode = Number.isInteger(error.statusCode)
    ? error.statusCode
    : 500;
  const message =
    statusCode === 500 && process.env.NODE_ENV === "production"
      ? "Internal server error"
      : error.message || "Internal server error";

  res.status(statusCode).json({ success: false, message });
};

module.exports = { notFound, errorHandler };
