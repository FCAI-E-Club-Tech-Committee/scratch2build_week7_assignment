# Scratch2Build Week #7 - Assignment #7: Express RESTful Event API

A modular Node.js & Express REST API with full CRUD operations backed by persistent disk storage (`data/events.json`), built as part of the Scratch2Build program (Week 7, Milestone 2).

## Features
- Full CRUD operations (`GET`, `POST`, `PUT`, `DELETE`) across 5 RESTful endpoints.
- Persistent disk storage in `data/events.json` using asynchronous `fs/promises` so events survive server restarts.
- Query filtering on `GET /api/events` via optional `?track=` (category) and `?search=` (title) parameters.
- Custom request logger middleware printing `[ISO_TIMESTAMP] METHOD /URL`.
- Centralized 4-parameter error-handling middleware and accurate HTTP status codes (`200`, `201`, `400`, `404`, `500`).

## Project Structure
```text
├── server.js                    # Express app setup, middleware pipeline & router mount
├── routes/
│   └── eventRoutes.js           # Thin route definitions mapped to controller handlers
├── controllers/
│   └── eventController.js       # Async fs/promises disk reads/writes, validation & HTTP responses
├── data/
│   └── events.json              # Persistent JSON storage
├── package.json                 # Dependencies & start scripts
└── .gitignore                   # Excludes node_modules/ and .env
