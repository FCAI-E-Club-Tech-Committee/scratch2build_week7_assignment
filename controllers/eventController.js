/**
 * Scratch2Build — Week 7 Assignment #7
 * File: controllers/eventController.js
 *
 * INSTRUCTIONS:
 * Implement all 5 CRUD controller handlers using non-blocking `fs/promises`
 * (`readFile` / `writeFile`) against `data/events.json`.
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

/**
 * Helper: Reads and parses events array from disk asynchronously.
 */
async function readEventsFromDisk() {
  const raw = await fs.readFile(DATA_PATH, "utf-8");
  return JSON.parse(raw);
}

/**
 * Helper: Serializes and writes updated events array to disk asynchronously.
 */
async function writeEventsToDisk(events) {
  await fs.writeFile(DATA_PATH, JSON.stringify(events, null, 2), "utf-8");
}

/**
 * Helper: true if value is a non-empty string.
 */
const isNonEmptyString = (value) =>
  typeof value === "string" && value.trim() !== "";

/**
 * Helper: true if value is a positive number.
 */
const isPositiveNumber = (value) =>
  typeof value === "number" && Number.isFinite(value) && value > 0;

/**
 * 1. GET /api/events
 * - Return `200 OK` with `{ count: events.length, events }`.
 */
export async function getAllEvents(req, res, next) {
  try {
    const events = await readEventsFromDisk();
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
      return res
        .status(404)
        .json({ error: `Event with id '${req.params.id}' not found` });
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
    const { title, category, date, capacity } = req.body || {};

    if (!isNonEmptyString(title) || !isNonEmptyString(category) || !isNonEmptyString(date)) {
      return res.status(400).json({
        error: "title, category, and date are required non-empty strings",
      });
    }

    if (capacity !== undefined && !isPositiveNumber(capacity)) {
      return res.status(400).json({ error: "capacity must be a positive number" });
    }

    const events = await readEventsFromDisk();

    const newEvent = {
      id: `evt_${Date.now()}`,
      title: title.trim(),
      category: category.trim(),
      date: date.trim(),
      capacity: capacity !== undefined ? capacity : 50,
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
      return res
        .status(404)
        .json({ error: `Event with id '${req.params.id}' not found` });
    }

    const { title, category, date, capacity } = req.body || {};

    if (
      title === undefined &&
      category === undefined &&
      date === undefined &&
      capacity === undefined
    ) {
      return res.status(400).json({ error: "No fields provided to update" });
    }

    if (title !== undefined && !isNonEmptyString(title)) {
      return res.status(400).json({ error: "title must be a non-empty string" });
    }
    if (category !== undefined && !isNonEmptyString(category)) {
      return res.status(400).json({ error: "category must be a non-empty string" });
    }
    if (date !== undefined && !isNonEmptyString(date)) {
      return res.status(400).json({ error: "date must be a non-empty string" });
    }
    if (capacity !== undefined && !isPositiveNumber(capacity)) {
      return res.status(400).json({ error: "capacity must be a positive number" });
    }

    const current = events[index];
    const updated = {
      ...current, // keeps the original id
      title: title !== undefined ? title.trim() : current.title,
      category: category !== undefined ? category.trim() : current.category,
      date: date !== undefined ? date.trim() : current.date,
      capacity: capacity !== undefined ? capacity : current.capacity,
    };

    events[index] = updated;
    await writeEventsToDisk(events);

    res.status(200).json(updated);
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
      return res
        .status(404)
        .json({ error: `Event with id '${req.params.id}' not found` });
    }

    const [deleted] = events.splice(index, 1);
    await writeEventsToDisk(events);

    res.status(200).json({ message: "Event deleted successfully", event: deleted });
  } catch (error) {
    next(error);
  }
}