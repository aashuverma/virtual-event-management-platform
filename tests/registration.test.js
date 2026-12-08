jest.mock("../src/services/email.service", () => ({
  sendRegistrationEmail: jest.fn().mockResolvedValue(undefined),
}));

const request = require("supertest");
const app = require("../src/app");
const store = require("../src/data/store");
const emailService = require("../src/services/email.service");

beforeEach(() => {
  store.reset();
  emailService.sendRegistrationEmail.mockClear();
});

const futureEvent = {
  title: "Backend Engineering Workshop",
  description: "Learn Node.js",
  date: "2099-01-15",
  time: "10:00",
  location: "Online",
};

async function createUser(role, email) {
  await request(app)
    .post("/register")
    .send({ name: `${role} User`, email, password: "Password123", role });
  const login = await request(app)
    .post("/login")
    .send({ email, password: "Password123" });
  return { token: login.body.data.token };
}

const auth = (token) => ({ Authorization: `Bearer ${token}` });

async function createEvent() {
  const organizer = await createUser("organizer", "org@example.com");
  const response = await request(app)
    .post("/events")
    .set(auth(organizer.token))
    .send(futureEvent);
  return { organizer, eventId: response.body.data.event.id };
}

describe("Participant registration", () => {
  test("attendee can register for an event", async () => {
    const { eventId } = await createEvent();
    const attendee = await createUser("attendee", "attendee@example.com");
    const response = await request(app)
      .post(`/events/${eventId}/register`)
      .set(auth(attendee.token));
    expect(response.status).toBe(201);
  });

  test("prevents duplicate registration", async () => {
    const { eventId } = await createEvent();
    const attendee = await createUser("attendee", "attendee@example.com");
    await request(app)
      .post(`/events/${eventId}/register`)
      .set(auth(attendee.token));
    const response = await request(app)
      .post(`/events/${eventId}/register`)
      .set(auth(attendee.token));
    expect(response.status).toBe(409);
  });

  test("organizer cannot register as attendee", async () => {
    const { organizer, eventId } = await createEvent();
    const response = await request(app)
      .post(`/events/${eventId}/register`)
      .set(auth(organizer.token));
    expect(response.status).toBe(403);
  });

  test("rejects registration for a past event", async () => {
    const organizer = await createUser("organizer", "org@example.com");
    const created = await request(app)
      .post("/events")
      .set(auth(organizer.token))
      .send({ ...futureEvent, date: "2020-01-15" });
    const attendee = await createUser("attendee", "attendee@example.com");
    const response = await request(app)
      .post(`/events/${created.body.data.event.id}/register`)
      .set(auth(attendee.token));
    expect(response.status).toBe(400);
  });

  test("sends email notification after successful registration", async () => {
    const { eventId } = await createEvent();
    const attendee = await createUser("attendee", "attendee@example.com");
    await request(app)
      .post(`/events/${eventId}/register`)
      .set(auth(attendee.token));
    expect(emailService.sendRegistrationEmail).toHaveBeenCalledTimes(1);
  });

  test("does not send email after failed registration", async () => {
    const { eventId } = await createEvent();
    const attendee = await createUser("attendee", "attendee@example.com");
    await request(app)
      .post(`/events/${eventId}/register`)
      .set(auth(attendee.token));
    await request(app)
      .post(`/events/${eventId}/register`)
      .set(auth(attendee.token));
    expect(emailService.sendRegistrationEmail).toHaveBeenCalledTimes(1);
  });

  test("attendee can view registrations", async () => {
    const { eventId } = await createEvent();
    const attendee = await createUser("attendee", "attendee@example.com");
    await request(app)
      .post(`/events/${eventId}/register`)
      .set(auth(attendee.token));
    const response = await request(app)
      .get("/my-registrations")
      .set(auth(attendee.token));
    expect(response.status).toBe(200);
    expect(response.body.data.registrations).toHaveLength(1);
  });

  test("attendee can cancel registration", async () => {
    const { eventId } = await createEvent();
    const attendee = await createUser("attendee", "attendee@example.com");
    await request(app)
      .post(`/events/${eventId}/register`)
      .set(auth(attendee.token));
    const response = await request(app)
      .delete(`/events/${eventId}/register`)
      .set(auth(attendee.token));
    expect(response.status).toBe(200);
  });

  test("organizer can view participants of own event", async () => {
    const { organizer, eventId } = await createEvent();
    const attendee = await createUser("attendee", "attendee@example.com");
    await request(app)
      .post(`/events/${eventId}/register`)
      .set(auth(attendee.token));
    const response = await request(app)
      .get(`/events/${eventId}/participants`)
      .set(auth(organizer.token));
    expect(response.status).toBe(200);
    expect(response.body.data.participantCount).toBe(1);
  });

  test("unauthorized users cannot view private participant information", async () => {
    const { eventId } = await createEvent();
    const attendee = await createUser("attendee", "attendee@example.com");
    const response = await request(app)
      .get(`/events/${eventId}/participants`)
      .set(auth(attendee.token));
    expect(response.status).toBe(403);
  });

  test("returns 404 when registering for an unknown event", async () => {
    const attendee = await createUser("attendee", "attendee@example.com");
    const response = await request(app)
      .post("/events/unknown-id/register")
      .set(auth(attendee.token));
    expect(response.status).toBe(404);
  });

  test("returns 404 when cancelling a registration that does not exist", async () => {
    const { eventId } = await createEvent();
    const attendee = await createUser("attendee", "attendee@example.com");
    const response = await request(app)
      .delete(`/events/${eventId}/register`)
      .set(auth(attendee.token));
    expect(response.status).toBe(404);
  });

  test("another organizer cannot view participant information", async () => {
    const { eventId } = await createEvent();
    const otherOrganizer = await createUser(
      "organizer",
      "other-org@example.com",
    );
    const response = await request(app)
      .get(`/events/${eventId}/participants`)
      .set(auth(otherOrganizer.token));
    expect(response.status).toBe(403);
  });
});
