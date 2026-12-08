# Virtual Event Management Backend

A RESTful API built with **Node.js and Express.js** for managing virtual events, user authentication, and attendee registrations.

The application uses in-memory storage, so all data resets when the server restarts.

## Features

- User registration and login with bcryptjs and JWT
- Role-based access for organizers and attendees
- Create, update, delete, and view events
- Event filtering and pagination
- Event registration and cancellation
- Duplicate and past-event registration prevention
- Organizer-only participant management
- Email notifications using Nodemailer
- Input validation and centralized error handling
- Security headers and configurable CORS
- API tests using Jest and Supertest

## Technology Stack

Node.js, Express.js, bcryptjs, JWT, dotenv, Nodemailer, express-validator, Helmet, CORS, UUID, Jest, and Supertest.

## Installation

**Requirements:** Node.js 18+ and npm.

```bash
npm install
cp .env.example .env
```

## Environment Variables

Configure your `.env` file:

```env
PORT=3000
JWT_SECRET=your-local-development-secret
JWT_EXPIRES_IN=1h
CORS_ORIGIN=*

SMTP_HOST=
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=
SMTP_PASS=
EMAIL_FROM="Virtual Events <no-reply@example.com>"
```

SMTP settings are optional. Without SMTP credentials, the application uses a mock email transport.

## Run the Application

Development mode:

```bash
npm run dev
```

Production-style start:

```bash
npm start
```

Server URL: `http://localhost:3000`

Health check: `GET /health`

## API Endpoints

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/register` | Public | Register a user |
| POST | `/login` | Public | Login and receive JWT |
| GET | `/health` | Public | Check server status |
| GET | `/events` | Authenticated | List events |
| GET | `/events/:id` | Authenticated | Get event details |
| POST | `/events` | Organizer | Create an event |
| PUT | `/events/:id` | Event owner | Update an event |
| DELETE | `/events/:id` | Event owner | Delete an event |
| POST | `/events/:id/register` | Attendee | Register for an event |
| DELETE | `/events/:id/register` | Attendee | Cancel registration |
| GET | `/events/:id/participants` | Event owner | View participants |
| GET | `/my-registrations` | Attendee | View personal registrations |

Protected routes require:

```http
Authorization: Bearer <jwt-token>
```

## Testing

Run the test suite:

```bash
npm test
```

The tests cover authentication, event management, authorization, and registration workflows.

## Storage

The application currently uses in-memory JavaScript data structures. No database is required, but users, events, and registrations are lost when the server restarts.

## Future Improvements

- MongoDB or PostgreSQL integration
- Refresh tokens and password reset
- Rate limiting
- Swagger API documentation
- Docker and CI/CD integratioz
