const { v4: uuidv4 } = require("uuid");
const store = require("../data/store");

const publicEvent = (event) => ({
  id: event.id,
  title: event.title,
  description: event.description,
  date: event.date,
  time: event.time,
  location: event.location,
  organizerId: event.organizerId,
  participantCount: event.participants.length,
  createdAt: event.createdAt,
  updatedAt: event.updatedAt,
});

const listEvents = ({ date, page = "1", limit = "10" }) => {
  let events = [...store.events];
  if (date) events = events.filter((event) => event.date === date);

  const pageNumber = Math.max(1, Number.parseInt(page, 10) || 1);
  const pageSize = Math.min(100, Math.max(1, Number.parseInt(limit, 10) || 10));
  const start = (pageNumber - 1) * pageSize;

  return {
    events: events.slice(start, start + pageSize).map(publicEvent),
    pagination: {
      page: pageNumber,
      limit: pageSize,
      total: events.length,
      totalPages: Math.ceil(events.length / pageSize),
    },
  };
};

const getEvent = (id) => {
  const event = store.events.find((item) => item.id === id);
  if (!event) {
    const error = new Error("Event not found");
    error.statusCode = 404;
    throw error;
  }
  return publicEvent(event);
};

const assertOwnership = (event, user) => {
  if (event.organizerId !== user.id) {
    const error = new Error("You can only modify or view your own events");
    error.statusCode = 403;
    throw error;
  }
};

const createEvent = (input, organizer) => {
  const now = new Date().toISOString();
  const event = {
    id: uuidv4(),
    title: input.title,
    description: input.description,
    date: input.date,
    time: input.time,
    location: input.location,
    organizerId: organizer.id,
    participants: [],
    createdAt: now,
    updatedAt: now,
  };
  store.events.push(event);
  return publicEvent(event);
};

const updateEvent = (id, input, organizer) => {
  const event = store.events.find((item) => item.id === id);
  if (!event) {
    const error = new Error("Event not found");
    error.statusCode = 404;
    throw error;
  }
  assertOwnership(event, organizer);

  event.title = input.title;
  event.description = input.description;
  event.date = input.date;
  event.time = input.time;
  event.location = input.location;
  event.updatedAt = new Date().toISOString();
  return publicEvent(event);
};

const deleteEvent = (id, organizer) => {
  const index = store.events.findIndex((item) => item.id === id);
  if (index === -1) {
    const error = new Error("Event not found");
    error.statusCode = 404;
    throw error;
  }
  assertOwnership(store.events[index], organizer);
  store.events.splice(index, 1);
};

module.exports = {
  listEvents,
  getEvent,
  createEvent,
  updateEvent,
  deleteEvent,
  publicEvent,
};
