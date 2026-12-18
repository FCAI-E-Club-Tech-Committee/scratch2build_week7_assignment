/**
 * Scratch2Build — Week 7 Assignment #7
 * File: controllers/eventController.js
 *
 * Event Schema:
 * {
 *   id: string,        // e.g., `evt_${Date.now()}`
 *   title: string,     // required non-empty string
 *   category: string,  // required non-empty string
 *   date: string,      // required non-empty string (YYYY-MM-DD)
 *   capacity: number   // optional positive number (default: 50)
 * }
 */

import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_PATH = path.join(__dirname, "..", "data", "events.json");

const DEFAULT_CAPACITY = 50;

/**
 * Helper: Reads and parses events array from disk asynchronously.
 */
async function readEventsFromDisk() {
  const raw = await fs.readFile(DATA_PATH, "utf-8");
  return raw.trim() ? JSON.parse(raw) : [];
}

/**
 * Helper: Serializes and writes updated events array to disk asynchronously.
 */
async function writeEventsToDisk(events) {
  await fs.writeFile(DATA_PATH, JSON.stringify(events, null, 2), "utf-8");
}

/**
 * Helper: true if value is a string that is not empty/whitespace.
 */
function isNonEmptyString(value) {
  return typeof value === "string" && value.trim() !== "";
}

/**
 * Helper: true if value is a real calendar date in YYYY-MM-DD format.
 */
function isValidDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const d = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
}

/**
 * Helper: validates an event-like object.
 * Returns an error message string, or null if everything is valid.
 */
function validateEventFields(data) {
  if (!isNonEmptyString(data.title)) {
    return "title is required and must be a non-empty string";
  }
  if (!isNonEmptyString(data.category)) {
    return "category is required and must be a non-empty string";
  }
  if (!isNonEmptyString(data.date) || !isValidDate(data.date.trim())) {
    return "date is required and must be a valid date in YYYY-MM-DD format";
  }
  if (
    data.capacity !== undefined &&
    (typeof data.capacity !== "number" || !Number.isFinite(data.capacity) || data.capacity <= 0)
  ) {
    return "capacity, if provided, must be a positive number";
  }
  return null;
}

/**
 * Helper: true if req.body is a plain JSON object.
 */
function isPlainObject(body) {
  return body !== null && typeof body === "object" && !Array.isArray(body);
}

/**
 * 1. GET /api/events
 * - Return `200 OK` with `{ count: events.length, events }`.
 * - Optional filters: ?track=<category> (exact, case-insensitive)
 *                     ?search=<text>    (matches title or category)
 */
export async function getAllEvents(req, res, next) {
  try {
    let events = await readEventsFromDisk();
    const { track, search } = req.query;

    if (typeof track === "string" && track.trim()) {
      const t = track.trim().toLowerCase();
      events = events.filter((e) => String(e.category).toLowerCase() === t);
    }

    if (typeof search === "string" && search.trim()) {
      const q = search.trim().toLowerCase();
      events = events.filter(
        (e) =>
          String(e.title).toLowerCase().includes(q) ||
          String(e.category).toLowerCase().includes(q)
      );
    }

    res.status(200).json({ count: events.length, events });
  } catch (error) {
    next(error);
  }
}

/**
 * 2. GET /api/events/:id
 * - Find event matching `req.params.id`.
 * - If not found, return `404 Not Found` with `{ error: "..." }`.
 * - If found, return `200 OK` with the event object.
 */
export async function getEventById(req, res, next) {
  try {
    const events = await readEventsFromDisk();
    const event = events.find((e) => e.id === req.params.id);

    if (!event) {
      return res.status(404).json({ error: `Event with id '${req.params.id}' not found` });
    }

    res.status(200).json(event);
  } catch (error) {
    next(error);
  }
}

/**
 * 3. POST /api/events
 * - Validate that `title`, `category`, and `date` are non-empty strings.
 * - If invalid, return `400 Bad Request` with `{ error: "..." }`.
 * - Create new event object (`id: \`evt_${Date.now()}\``), persist to disk,
 *   and return `201 Created` with the newly created event.
 */
export async function createEvent(req, res, next) {
  try {
    if (!isPlainObject(req.body)) {
      return res.status(400).json({ error: "Request body must be a JSON object" });
    }

    const errorMessage = validateEventFields(req.body);
    if (errorMessage) {
      return res.status(400).json({ error: errorMessage });
    }

    const events = await readEventsFromDisk();

    // Unique id: evt_<timestamp>, bumped if two events are created in the same millisecond
    let idNumber = Date.now();
    while (events.some((e) => e.id === `evt_${idNumber}`)) idNumber += 1;

    const newEvent = {
      id: `evt_${idNumber}`,
      title: req.body.title.trim(),
      category: req.body.category.trim(),
      date: req.body.date.trim(),
      capacity: req.body.capacity ?? DEFAULT_CAPACITY,
    };

    events.push(newEvent);
    await writeEventsToDisk(events);

    res.status(201).json(newEvent);
  } catch (error) {
    next(error);
  }
}

/**
 * 4. PUT /api/events/:id
 * - Find event matching `req.params.id`; return `404 Not Found` if missing.
 * - Validate updated fields (`title`, `category`, `date`); return `400 Bad Request` if invalid.
 * - Update record without overwriting `id`, persist to disk, and return `200 OK`.
 */
export async function updateEvent(req, res, next) {
  try {
    const events = await readEventsFromDisk();
    const index = events.findIndex((e) => e.id === req.params.id);

    if (index === -1) {
      return res.status(404).json({ error: `Event with id '${req.params.id}' not found` });
    }

    if (!isPlainObject(req.body)) {
      return res.status(400).json({ error: "Request body must be a JSON object" });
    }

    const updatable = ["title", "category", "date", "capacity"];
    if (!updatable.some((field) => req.body[field] !== undefined)) {
      return res.status(400).json({ error: `Provide at least one field to update: ${updatable.join(", ")}` });
    }

    // Merge the changes onto the existing event, then validate the final result
    const merged = { ...events[index] };
    for (const field of updatable) {
      if (req.body[field] !== undefined) merged[field] = req.body[field];
    }

    const errorMessage = validateEventFields(merged);
    if (errorMessage) {
      return res.status(400).json({ error: errorMessage });
    }

    const updatedEvent = {
      id: events[index].id, // id is never overwritten
      title: merged.title.trim(),
      category: merged.category.trim(),
      date: merged.date.trim(),
      capacity: merged.capacity ?? DEFAULT_CAPACITY,
    };

    events[index] = updatedEvent;
    await writeEventsToDisk(events);

    res.status(200).json(updatedEvent);
  } catch (error) {
    next(error);
  }
}

/**
 * 5. DELETE /api/events/:id
 * - Find event matching `req.params.id`; return `404 Not Found` if missing.
 * - Remove event from array, persist updated list to disk, and return `200 OK`.
 */
export async function deleteEvent(req, res, next) {
  try {
    const events = await readEventsFromDisk();
    const index = events.findIndex((e) => e.id === req.params.id);

    if (index === -1) {
      return res.status(404).json({ error: `Event with id '${req.params.id}' not found` });
    }

    const [deletedEvent] = events.splice(index, 1);
    await writeEventsToDisk(events);

    res.status(200).json({ message: "Event deleted successfully", event: deletedEvent });
  } catch (error) {
    next(error);
  }
}