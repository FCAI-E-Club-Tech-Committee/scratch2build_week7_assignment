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
 * 1. GET /api/events
 * - Return `200 OK` with `{ count: events.length, events }`.
 */
export async function getAllEvents(req, res, next) {
  try {
    let events = await readEventsFromDisk();
    const { track, category, search } = req.query;

    const filterTerm = (track || category || "").trim().toLowerCase();
    if (filterTerm) {
      events = events.filter(
        (evt) => evt.category && evt.category.toLowerCase() === filterTerm
      );
    }

    if (search && search.trim() !== "") {
      const q = search.trim().toLowerCase();
      events = events.filter(
        (evt) =>
          (evt.title && evt.title.toLowerCase().includes(q)) ||
          (evt.category && evt.category.toLowerCase().includes(q))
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
    const event = events.find((evt) => evt.id === req.params.id);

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
    const { title, category, date, capacity } = req.body;

    if (
      typeof title !== "string" || !title.trim() ||
      typeof category !== "string" || !category.trim() ||
      typeof date !== "string" || !date.trim()
    ) {
      return res.status(400).json({
        error: "title, category, and date are required non-empty strings",
      });
    }

    let parsedCapacity = 50;
    if (capacity !== undefined) {
      const num = Number(capacity);
      if (!Number.isFinite(num) || num <= 0) {
        return res.status(400).json({
          error: "capacity must be a positive number",
        });
      }
      parsedCapacity = num;
    }

    const events = await readEventsFromDisk();
    const newEvent = {
      id: `evt_${Date.now()}`,
      title: title.trim(),
      category: category.trim(),
      date: date.trim(),
      capacity: parsedCapacity,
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
    const index = events.findIndex((evt) => evt.id === req.params.id);

    if (index === -1) {
      return res.status(404).json({ error: `Event with id '${req.params.id}' not found` });
    }

    const { title, category, date, capacity } = req.body;

    if (
      typeof title !== "string" || !title.trim() ||
      typeof category !== "string" || !category.trim() ||
      typeof date !== "string" || !date.trim()
    ) {
      return res.status(400).json({
        error: "title, category, and date are required non-empty strings",
      });
    }

    let parsedCapacity = events[index].capacity;
    if (capacity !== undefined) {
      const num = Number(capacity);
      if (!Number.isFinite(num) || num <= 0) {
        return res.status(400).json({
          error: "capacity must be a positive number",
        });
      }
      parsedCapacity = num;
    }

    const updatedEvent = {
      ...events[index],
      id: events[index].id,
      title: title.trim(),
      category: category.trim(),
      date: date.trim(),
      capacity: parsedCapacity,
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
    const index = events.findIndex((evt) => evt.id === req.params.id);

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
