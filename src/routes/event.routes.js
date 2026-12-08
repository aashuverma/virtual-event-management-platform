const express = require("express");
const controller = require("../controllers/event.controller");
const auth = require("../middleware/auth.middleware");
const requireRole = require("../middleware/role.middleware");
const validate = require("../middleware/validation.middleware");
const {
  eventValidation,
  eventIdValidation,
  eventListValidation,
} = require("../validators/event.validator");

const router = express.Router();
router.use(auth);
router.get("/", eventListValidation, validate, controller.listEvents);
router.get("/:id", eventIdValidation, validate, controller.getEvent);
router.post(
  "/",
  requireRole("organizer"),
  eventValidation,
  validate,
  controller.createEvent,
);
router.put(
  "/:id",
  requireRole("organizer"),
  eventIdValidation,
  eventValidation,
  validate,
  controller.updateEvent,
);
router.delete(
  "/:id",
  requireRole("organizer"),
  eventIdValidation,
  validate,
  controller.deleteEvent,
);

module.exports = router;
