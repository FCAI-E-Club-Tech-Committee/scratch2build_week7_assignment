# Scratch2build Week #7 - Assignment #7

Express RESTful Event API: build a modular Node.js & Express REST API with full CRUD operations backed by persistent disk storage, as part of the scratch2build program (Week 7, Milestone 2).

> **Deadline:** Thursday, 11:59 PM EET · **Deliverable:** feature-branch Pull Request + 1 peer code review

## Features
Once you implement the API, it will:
- Create, read, update and delete events through 5 REST endpoints
- Keep data on disk in `data/events.json`, so events survive a server restart
- Filter the event list with optional `?track=` or `?search=` query parameters
- Log every request with a custom logger middleware
- Return accurate JSON payloads and HTTP status codes (`200`, `201`, `400`, `404`, `500`)

## Tech Stack
Node.js v18+ · Express v4.x · `fs/promises` · Thunder Client / Postman · Git & GitHub

## Project Structure
- `server.js` — app setup, custom logger middleware, `express.json()`, router mount and error handler
- `routes/eventRoutes.js` — Express Router that maps HTTP verbs to controller functions (keep it thin)
- `controllers/eventController.js` — async `fs/promises` reads and writes, validation and HTTP status codes
- `data/events.json` — persistent JSON array, initialized with `[]` or seed objects
- `package.json` — Express dependency and the `"start": "node server.js"` script
- `.gitignore` — must ignore `node_modules/` and `.env`
- `README.md` — this file. Your final version must include setup steps, an endpoint table and sample JSON request bodies
- `.github/PULL_REQUEST_TEMPLATE.md` — template used for every Pull Request

## Run Locally
1. **Fork** this repository on GitHub.
2. Clone your fork and create your branch **before** writing any code:

   ```bash
   git clone https://github.com/<your-username>/scratch2build_week7_assignment.git
   cd scratch2build_week7_assignment
   git checkout -b feature/event-crud-api
   code .
   ```

3. Fill in `package.json` with the Express dependency and the `start` script, then install and run:

   ```bash
   npm install
   npm start
   ```

## Your Task

### 1. Configure the middleware pipeline in `server.js`
- Register a custom request-logging middleware **before** your routes. It logs `[ISO_TIMESTAMP] METHOD /URL` to the console and calls `next()`.
- Register `app.use(express.json())` so incoming JSON request bodies populate `req.body`.
- Mount your router with `app.use("/api/events", eventRoutes)`.
- Add a centralized error-handling middleware with **4 parameters** `(err, req, res, next)` that returns HTTP `500`.

### 2. Implement all 5 REST endpoints
Keep route definitions thin in `routes/eventRoutes.js`, and place all `fs/promises` logic inside `controllers/eventController.js`, wrapped in `try/catch` blocks.

| Method | Endpoint | Expected behavior and validation | Status codes |
| --- | --- | --- | --- |
| `GET` | `/api/events` | Reads `data/events.json` asynchronously and returns all events. Supports optional `?track=` or `?search=` query filtering | `200 OK`, `500 Server Error` |
| `GET` | `/api/events/:id` | Finds a single event matching `req.params.id`. Returns a JSON error object if the ID does not exist | `200 OK`, `404 Not Found` |
| `POST` | `/api/events` | Validates required fields `title`, `category`, and `date` (with optional `capacity`, defaulting to `50`). Generates a unique `id`, appends to `events.json` and saves to disk | `201 Created`, `400 Bad Request` |
| `PUT` | `/api/events/:id` | Locates the event by `id`, validates the updated fields, persists the updated array to `events.json` and returns the updated record | `200 OK`, `400` / `404` |
| `DELETE` | `/api/events/:id` | Removes the matching event from `events.json` and writes the updated array to disk. Returns `404` if the ID is missing | `200 OK`, `404 Not Found` |

### Sample JSON Request Bodies

#### Create Event (`POST /api/events`)
```json
{
  "title": "Node.js & Express Deep Dive",
  "category": "Workshop",
  "date": "2026-12-25",
  "capacity": 80
}
```

#### Update Event (`PUT /api/events/:id`)
```json
{
  "title": "Node.js & Express Deep Dive (Updated)",
  "category": "Workshop",
  "date": "2026-12-26",
  "capacity": 100
}
```

## Verify Before You Push
- [ ] **All 5 routes:** test each one in Thunder Client / Postman, including `200`, `201`, `400` and `404` responses.
- [ ] **Persistence:** create and update events, stop and restart `node server.js`, and confirm the changes are still in `data/events.json`.
- [ ] **Separation:** routes stay thin, and the `fs/promises` logic and `try/catch` blocks live in the controller.
- [ ] **Git hygiene:** `node_modules/` is excluded by `.gitignore` and you worked on a `feature/*` branch.

## Git Workflow
- `main` is never pushed to directly.
- All work lives on `feature/event-crud-api` with small, atomic commits.
- Changes reach `main` only through a Pull Request.

```bash
git add .
git commit -m "feat(api): implement event CRUD with persistent disk storage"
git push -u origin feature/event-crud-api
```

### Submit
1. Open a Pull Request targeting `main`.
2. Fill in the template, including the **2-sentence Concept Explanation** in the PR description.
3. Review a teammate's PR: **Files changed** → blue **+** next to a line → leave at least **1 constructive inline comment**.

## Squad Capstone Deliverable
Before Thursday at 11:59 PM EET, every squad must initialize its standalone backend service inside `squad-[name]-capstone/backend/` via Pull Request, aligned with Week 5's `database/schema.sql` and Week 6's `docs/api-contract.md`.

| Role | Week 7 action items | PR deliverable |
| --- | --- | --- |
| **Backend & Data Lead** | Initialize `backend/package.json` and `backend/server.js` (with `express.json()`, logger middleware and `GET /api/health`). Implement the initial `GET` and `POST` routes and controllers for the primary MVP resource, backed by a seed JSON file | `feature/backend-core` PR with working health and resource endpoints |
| **Frontend State & Logic Lead** | Update `services/apiService.js` endpoint URLs and JSON payload keys to match the new local Express routes (`http://localhost:5000/api/...`), and verify request/response shapes against `docs/api-contract.md` | `feature/api-client-sync` PR or contract review |
| **Product & UI/UX Lead** | Audit form inputs and validation error containers on the frontend views, so every required backend field (`400 Bad Request` rules) has a UI input and a clear error message | `feature/form-schema-align` PR or UI audit note |
| **Git & QA Release Lead** | Verify `backend/node_modules/` is excluded in the root `.gitignore`, run Thunder Client tests against every squad endpoint (`200`, `201`, `400`, `404`), and enforce inline peer reviews before merging to `main` | QA test verification log + PR merge approval |

## Optional Bonus
- Add query-string pagination or sorting to `GET /api/events`
- Write a dedicated input-validation middleware function
- Add a Thunder Client / Postman test collection JSON to your repo

## Blocked? Follow the 4-Step Unblocking Rule
1. Read the **Terminal / HTTP error**.
2. Inspect the request and response in **Thunder Client**.
3. Check the **Express docs**.
4. Post a structured **Expected vs. Actual** log in Discord, not just a screenshot of the error.
