const { body, param, query } = require("express-validator");

const isRealDate = (value) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
};

const eventValidation = [
  body("title")
    .trim()
    .notEmpty()
    .withMessage("Title is required")
    .isLength({ max: 150 })
    .withMessage("Title must be 150 characters or fewer"),
  body("description")
    .trim()
    .notEmpty()
    .withMessage("Description is required")
    .isLength({ max: 5000 })
    .withMessage("Description must be 5000 characters or fewer"),
  body("date")
    .matches(/^\d{4}-\d{2}-\d{2}$/)
    .withMessage("Date must use YYYY-MM-DD format")
    .custom(isRealDate)
    .withMessage("Date must be a valid calendar date"),
  body("time")
    .matches(/^([01]\d|2[0-3]):[0-5]\d$/)
    .withMessage("Time must use HH:MM format"),
  body("location")
    .trim()
    .notEmpty()
    .withMessage("Location is required")
    .isLength({ max: 300 })
    .withMessage("Location must be 300 characters or fewer"),
];

const eventIdValidation = [
  param("id").trim().notEmpty().withMessage("Event ID is required"),
];

const eventListValidation = [
  query("date")
    .optional()
    .matches(/^\d{4}-\d{2}-\d{2}$/)
    .withMessage("Date must use YYYY-MM-DD format")
    .bail()
    .custom(isRealDate)
    .withMessage("Date must be a valid calendar date"),
  query("page")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Page must be a positive integer"),
  query("limit")
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage("Limit must be between 1 and 100"),
];

module.exports = { eventValidation, eventIdValidation, eventListValidation };
