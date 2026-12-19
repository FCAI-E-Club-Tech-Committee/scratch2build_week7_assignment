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

function isNonEmptyString(value) {
  return typeof value === "string" && value.trim() !== "";
}

function isPositiveNumber(value) {
  return typeof value === "number" && Number.isFinite(value) && value > 0;
}

function nextEventId(events) {
  const highest = events.reduce((max, event) => {
    const n = Number(String(event.id).replace(/^evt_/, ""));
    return Number.isFinite(n) && n > max ? n : max;
  }, 0);
  return `evt_${highest + 1}`;
}

/**
 * 1. GET /api/events
 * - Return `200 OK` with `{ count: events.length, events }`.
 */
export async function getAllEvents(req, res, next) {
  try {
    // TODO: Read events from disk and send 200 JSON response
    let events = await readEventsFromDisk();
    const { track, category, search } = req.query;

    const wantedCategory = category || track;
    if (wantedCategory) {
      const wanted = String(wantedCategory).toLowerCase();
      events = events.filter(
        (event) => String(event.category ?? "").toLowerCase() === wanted
      );
    }

    if (search) {
      const query = String(search).toLowerCase();
      events = events.filter(
        (event) =>
          String(event.title ?? "").toLowerCase().includes(query) ||
          String(event.category ?? "").toLowerCase().includes(query)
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
    // TODO: Find event by req.params.id or return 404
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
    // TODO: Validate req.body, append new event, write to disk, and return 201
    const { title, category, date, capacity } = req.body || {};

    if (!isNonEmptyString(title) || !isNonEmptyString(category) || !isNonEmptyString(date)) {
      return res.status(400).json({
        error: "title, category, and date are required and must be non-empty strings",
      });
    }

    if (capacity !== undefined && !isPositiveNumber(capacity)) {
      return res.status(400).json({ error: "capacity must be a positive number" });
    }

    const events = await readEventsFromDisk();

    const newEvent = {
      id: nextEventId(events),
      title: title.trim(),
      category: category.trim(),
      date: date.trim(),
      capacity: capacity === undefined ? 50 : capacity,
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
    // TODO: Validate, update matching event, save to disk, and return 200
    const events = await readEventsFromDisk();
    const index = events.findIndex((e) => e.id === req.params.id);

    if (index === -1) {
      return res
        .status(404)
        .json({ error: `Event with id '${req.params.id}' not found` });
    }

    const body = req.body || {};
    const updates = {};

    for (const field of ["title", "category", "date"]) {
      if (body[field] !== undefined) {
        if (!isNonEmptyString(body[field])) {
          return res
            .status(400)
            .json({ error: `${field} must be a non-empty string` });
        }
        updates[field] = body[field].trim();
      }
    }

    if (body.capacity !== undefined) {
      if (!isPositiveNumber(body.capacity)) {
        return res.status(400).json({ error: "capacity must be a positive number" });
      }
      updates.capacity = body.capacity;
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        error: "Provide at least one of: title, category, date, capacity",
      });
    }

    events[index] = { ...events[index], ...updates, id: events[index].id };
    await writeEventsToDisk(events);

    res.status(200).json(events[index]);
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
    // TODO: Delete matching event, save to disk, and return 200 confirmation
    const events = await readEventsFromDisk();
    const index = events.findIndex((e) => e.id === req.params.id);

    if (index === -1) {
      return res
        .status(404)
        .json({ error: `Event with id '${req.params.id}' not found` });
    }

    const [removed] = events.splice(index, 1);
    await writeEventsToDisk(events);

    res.status(200).json({ message: "Event deleted successfully", event: removed });
  } catch (error) {
    next(error);
  }
}