const request = require("supertest");
const app = require("../src/app");
const store = require("../src/data/store");

beforeEach(() => store.reset());

const futureEvent = {
  title: "Backend Engineering Workshop",
  description: "Learn Node.js and Express",
  date: "2099-01-15",
  time: "10:00",
  location: "Online",
};

async function createUser(role, email) {
  const response = await request(app)
    .post("/register")
    .send({
      name: `${role} User`,
      email,
      password: "Password123",
      role,
    });
  const login = await request(app)
    .post("/login")
    .send({ email, password: "Password123" });
  return { user: response.body.data.user, token: login.body.data.token };
}

const auth = (token) => ({ Authorization: `Bearer ${token}` });

describe("Event management", () => {
  test("organizer can create an event", async () => {
    const organizer = await createUser("organizer", "org@example.com");
    const response = await request(app)
      .post("/events")
      .set(auth(organizer.token))
      .send(futureEvent);
    expect(response.status).toBe(201);
    expect(response.body.data.event.participantCount).toBe(0);
    expect(response.body.data.event.participants).toBeUndefined();
  });

  test("attendee cannot create an event", async () => {
    const attendee = await createUser("attendee", "attendee@example.com");
    const response = await request(app)
      .post("/events")
      .set(auth(attendee.token))
      .send(futureEvent);
    expect(response.status).toBe(403);
  });

  test("authenticated organizer can view events", async () => {
    const organizer = await createUser("organizer", "org@example.com");
    await request(app)
      .post("/events")
      .set(auth(organizer.token))
      .send(futureEvent);
    const response = await request(app)
      .get("/events")
      .set(auth(organizer.token));
    expect(response.status).toBe(200);
    expect(response.body.data.events).toHaveLength(1);
  });

  test("organizer can update own event", async () => {
    const organizer = await createUser("organizer", "org@example.com");
    const created = await request(app)
      .post("/events")
      .set(auth(organizer.token))
      .send(futureEvent);
    const id = created.body.data.event.id;
    const response = await request(app)
      .put(`/events/${id}`)
      .set(auth(organizer.token))
      .send({ ...futureEvent, title: "Updated title" });
    expect(response.status).toBe(200);
    expect(response.body.data.event.title).toBe("Updated title");
  });

  test("organizer cannot update another organizer event", async () => {
    const first = await createUser("organizer", "first@example.com");
    const second = await createUser("organizer", "second@example.com");
    const created = await request(app)
      .post("/events")
      .set(auth(first.token))
      .send(futureEvent);
    const response = await request(app)
      .put(`/events/${created.body.data.event.id}`)
      .set(auth(second.token))
      .send(futureEvent);
    expect(response.status).toBe(403);
  });

  test("organizer can delete own event", async () => {
    const organizer = await createUser("organizer", "org@example.com");
    const created = await request(app)
      .post("/events")
      .set(auth(organizer.token))
      .send(futureEvent);
    const response = await request(app)
      .delete(`/events/${created.body.data.event.id}`)
      .set(auth(organizer.token));
    expect(response.status).toBe(200);
  });

  test("attendee cannot delete events", async () => {
    const organizer = await createUser("organizer", "org@example.com");
    const attendee = await createUser("attendee", "attendee@example.com");
    const created = await request(app)
      .post("/events")
      .set(auth(organizer.token))
      .send(futureEvent);
    const response = await request(app)
      .delete(`/events/${created.body.data.event.id}`)
      .set(auth(attendee.token));
    expect(response.status).toBe(403);
  });

  test("returns 404 for unknown event", async () => {
    const attendee = await createUser("attendee", "attendee@example.com");
    const response = await request(app)
      .get("/events/unknown-id")
      .set(auth(attendee.token));
    expect(response.status).toBe(404);
  });

  test("validates event fields", async () => {
    const organizer = await createUser("organizer", "org@example.com");
    const response = await request(app)
      .post("/events")
      .set(auth(organizer.token))
      .send({ title: "" });
    expect(response.status).toBe(400);
  });

  test("rejects impossible calendar dates", async () => {
    const organizer = await createUser("organizer", "org@example.com");
    const response = await request(app)
      .post("/events")
      .set(auth(organizer.token))
      .send({ ...futureEvent, date: "2027-02-30" });
    expect(response.status).toBe(400);
  });

  test("rejects invalid pagination values", async () => {
    const attendee = await createUser("attendee", "attendee@example.com");
    const response = await request(app)
      .get("/events?page=0&limit=101")
      .set(auth(attendee.token));
    expect(response.status).toBe(400);
  });

  test("organizer cannot delete another organizer event", async () => {
    const first = await createUser("organizer", "first@example.com");
    const second = await createUser("organizer", "second@example.com");
    const created = await request(app)
      .post("/events")
      .set(auth(first.token))
      .send(futureEvent);

    const response = await request(app)
      .delete(`/events/${created.body.data.event.id}`)
      .set(auth(second.token));

    expect(response.status).toBe(403);
  });

  test("public event details do not expose participant user IDs", async () => {
    const organizer = await createUser("organizer", "org@example.com");
    const created = await request(app)
      .post("/events")
      .set(auth(organizer.token))
      .send(futureEvent);
    const attendee = await createUser("attendee", "attendee@example.com");

    await request(app)
      .post(`/events/${created.body.data.event.id}/register`)
      .set(auth(attendee.token));

    const response = await request(app)
      .get(`/events/${created.body.data.event.id}`)
      .set(auth(attendee.token));

    expect(response.status).toBe(200);
    expect(response.body.data.event.participants).toBeUndefined();
  });

  test("rejects malformed JSON", async () => {
    const response = await request(app)
      .post("/register")
      .set("Content-Type", "application/json")
      .send('{"name":');

    expect(response.status).toBe(400);
    expect(response.body.message).toBe("Invalid JSON payload");
  });
});
