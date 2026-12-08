const eventService = require("../services/event.service");
const asyncHandler = require("../utils/asyncHandler");
const { success } = require("../utils/response");

module.exports = {
  listEvents: asyncHandler(async (req, res) => {
    success(
      res,
      200,
      "Events retrieved successfully",
      eventService.listEvents(req.query),
    );
  }),
  getEvent: asyncHandler(async (req, res) => {
    success(res, 200, "Event retrieved successfully", {
      event: eventService.getEvent(req.params.id),
    });
  }),
  createEvent: asyncHandler(async (req, res) => {
    const event = eventService.createEvent(req.body, req.user);
    success(res, 201, "Event created successfully", { event });
  }),
  updateEvent: asyncHandler(async (req, res) => {
    const event = eventService.updateEvent(req.params.id, req.body, req.user);
    success(res, 200, "Event updated successfully", { event });
  }),
  deleteEvent: asyncHandler(async (req, res) => {
    eventService.deleteEvent(req.params.id, req.user);
    success(res, 200, "Event deleted successfully");
  }),
};
