const registrationService = require("../services/registration.service");
const asyncHandler = require("../utils/asyncHandler");
const { success } = require("../utils/response");

module.exports = {
  registerForEvent: asyncHandler(async (req, res) => {
    const event = await registrationService.registerForEvent(
      req.params.id,
      req.user,
    );
    success(res, 201, "Event registration successful", {
      event: {
        id: event.id,
        title: event.title,
        date: event.date,
        time: event.time,
        location: event.location,
      },
    });
  }),
  getParticipants: asyncHandler(async (req, res) => {
    const participants = registrationService.getParticipants(
      req.params.id,
      req.user,
    );
    success(res, 200, "Participants retrieved successfully", {
      participants,
      participantCount: participants.length,
    });
  }),
  getMyRegistrations: asyncHandler(async (req, res) => {
    const registrations = registrationService.getMyRegistrations(req.user);
    success(res, 200, "Registrations retrieved successfully", {
      registrations,
    });
  }),
  cancelRegistration: asyncHandler(async (req, res) => {
    registrationService.cancelRegistration(req.params.id, req.user);
    success(res, 200, "Registration cancelled successfully");
  }),
};
