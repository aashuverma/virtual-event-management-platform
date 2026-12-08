const request = require("supertest");
const app = require("../src/app");
const store = require("../src/data/store");

beforeEach(() => store.reset());

const register = (overrides = {}) =>
  request(app)
    .post("/register")
    .send({
      name: "Test Attendee",
      email: "attendee@example.com",
      password: "Password123",
      role: "attendee",
      ...overrides,
    });

describe("Authentication", () => {
  test("registers a new attendee successfully", async () => {
    const response = await register();
    expect(response.status).toBe(201);
    expect(response.body.data.user.role).toBe("attendee");
    expect(response.body.data.user.password).toBeUndefined();
  });

  test("registers a new organizer successfully", async () => {
    const response = await register({
      name: "Test Organizer",
      email: "organizer@example.com",
      role: "organizer",
    });
    expect(response.status).toBe(201);
    expect(response.body.data.user.role).toBe("organizer");
  });

  test("rejects duplicate email registration", async () => {
    await register();
    const response = await register();
    expect(response.status).toBe(409);
  });

  test("rejects invalid email", async () => {
    const response = await register({ email: "not-an-email" });
    expect(response.status).toBe(400);
  });

  test("rejects weak or invalid passwords", async () => {
    const weak = await register({ password: "weak" });
    const noUpper = await register({
      email: "two@example.com",
      password: "password123",
    });
    expect(weak.status).toBe(400);
    expect(noUpper.status).toBe(400);
  });

  test("logs in successfully", async () => {
    await register();
    const response = await request(app)
      .post("/login")
      .send({ email: "attendee@example.com", password: "Password123" });
    expect(response.status).toBe(200);
    expect(response.body.data.token).toBeTruthy();
  });

  test("rejects incorrect password", async () => {
    await register();
    const response = await request(app)
      .post("/login")
      .send({ email: "attendee@example.com", password: "WrongPassword1" });
    expect(response.status).toBe(401);
  });

  test("rejects invalid JWT", async () => {
    const response = await request(app)
      .get("/events")
      .set("Authorization", "Bearer invalid-token");
    expect(response.status).toBe(401);
  });

  test("rejects requests without authentication", async () => {
    const response = await request(app).get("/events");
    expect(response.status).toBe(401);
  });
});
