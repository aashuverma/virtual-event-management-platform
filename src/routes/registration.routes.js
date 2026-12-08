const express = require("express");
const controller = require("../controllers/registration.controller");
const auth = require("../middleware/auth.middleware");
const requireRole = require("../middleware/role.middleware");
const validate = require("../middleware/validation.middleware");
const { eventIdValidation } = require("../validators/event.validator");

const router = express.Router();
router.use(auth);
router.post(
  "/events/:id/register",
  requireRole("attendee"),
  eventIdValidation,
  validate,
  controller.registerForEvent,
);
router.get(
  "/events/:id/participants",
  requireRole("organizer"),
  eventIdValidation,
  validate,
  controller.getParticipants,
);
router.get(
  "/my-registrations",
  requireRole("attendee"),
  controller.getMyRegistrations,
);
router.delete(
  "/events/:id/register",
  requireRole("attendee"),
  eventIdValidation,
  validate,
  controller.cancelRegistration,
);

module.exports = router;
