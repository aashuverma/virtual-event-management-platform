const store = require("../data/store");
const emailService = require("./email.service");

const findEvent = (eventId) => {
  const event = store.events.find((item) => item.id === eventId);
  if (!event) {
    const error = new Error("Event not found");
    error.statusCode = 404;
    throw error;
  }
  return event;
};

const registerForEvent = async (eventId, user) => {
  if (user.role !== "attendee") {
    const error = new Error("Only attendees can register for events");
    error.statusCode = 403;
    throw error;
  }
  const event = findEvent(eventId);
  if (
    event.participants.some((participant) => participant.userId === user.id)
  ) {
    const error = new Error("You are already registered for this event");
    error.statusCode = 409;
    throw error;
  }

  const eventStart = new Date(`${event.date}T${event.time}:00`);
  if (Number.isNaN(eventStart.getTime()) || eventStart.getTime() < Date.now()) {
    const error = new Error("Cannot register for a past event");
    error.statusCode = 400;
    throw error;
  }

  event.participants.push({
    userId: user.id,
    registeredAt: new Date().toISOString(),
  });
  await emailService.sendRegistrationEmail(user, event);
  return event;
};

const getParticipants = (eventId, organizer) => {
  const event = findEvent(eventId);
  if (event.organizerId !== organizer.id) {
    const error = new Error(
      "You can only view participants for your own events",
    );
    error.statusCode = 403;
    throw error;
  }
  return event.participants.map((participant) => {
    const user = store.users.find((item) => item.id === participant.userId);
    return {
      userId: participant.userId,
      name: user ? user.name : null,
      email: user ? user.email : null,
      registeredAt: participant.registeredAt,
    };
  });
};

const getMyRegistrations = (user) =>
  store.events
    .filter((event) =>
      event.participants.some((participant) => participant.userId === user.id),
    )
    .map((event) => {
      const participant = event.participants.find(
        (item) => item.userId === user.id,
      );
      return {
        event: {
          id: event.id,
          title: event.title,
          description: event.description,
          date: event.date,
          time: event.time,
          location: event.location,
          organizerId: event.organizerId,
        },
        registeredAt: participant.registeredAt,
      };
    });

const cancelRegistration = (eventId, user) => {
  if (user.role !== "attendee") {
    const error = new Error("Only attendees can cancel event registrations");
    error.statusCode = 403;
    throw error;
  }
  const event = findEvent(eventId);
  const index = event.participants.findIndex(
    (participant) => participant.userId === user.id,
  );
  if (index === -1) {
    const error = new Error("Registration not found");
    error.statusCode = 404;
    throw error;
  }
  event.participants.splice(index, 1);
};

module.exports = {
  registerForEvent,
  getParticipants,
  getMyRegistrations,
  cancelRegistration,
};
