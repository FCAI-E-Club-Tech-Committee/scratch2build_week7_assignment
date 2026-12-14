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

function validateEventPayload(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { error: "Request body must be a JSON object" };
  }

  const { title, category, date, capacity } = body;

  if (typeof title !== "string" || title.trim().length === 0) {
    return { error: "Field 'title' is required and must be a non-empty string" };
  }
  if (typeof category !== "string" || category.trim().length === 0) {
    return { error: "Field 'category' is required and must be a non-empty string" };
  }
  if (typeof date !== "string" || date.trim().length === 0) {
    return { error: "Field 'date' is required and must be a non-empty string" };
  }
  if (
    capacity !== undefined &&
    (typeof capacity !== "number" || !Number.isFinite(capacity) || capacity <= 0)
  ) {
    return { error: "Field 'capacity' must be a positive number" };
  }

  return {
    value: {
      title: title.trim(),
      category: category.trim(),
      date: date.trim(),
      capacity,
    },
  };
}

/**
 * 1. GET /api/events
 * - Return `200 OK` with `{ count: events.length, events }`.
 */
export async function getAllEvents(req, res, next) {
  try {
    // TODO: Read events from disk and send 200 JSON response
    let events = await readEventsFromDisk();
    const { track, search } = req.query;

    if (typeof track === "string" && track.trim().length > 0) {
      const normalizedTrack = track.trim().toLowerCase();
      events = events.filter((event) => {
        const eventTrack = event.track ?? event.category ?? "";
        return String(eventTrack).toLowerCase() === normalizedTrack;
      });
    }

    if (typeof search === "string" && search.trim().length > 0) {
      const normalizedSearch = search.trim().toLowerCase();
      events = events.filter((event) =>
        [event.title, event.category, event.track, event.location, event.date].some(
          (field) =>
            typeof field === "string" &&
            field.toLowerCase().includes(normalizedSearch)
        )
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
    const event = events.find((item) => item.id === req.params.id);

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
    const { error, value } = validateEventPayload(req.body);
    if (error) {
      return res.status(400).json({ error });
    }

    const events = await readEventsFromDisk();
    let newId = `evt_${Date.now()}`;
    while (events.some((item) => item.id === newId)) {
      newId = `evt_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
    }

    const newEvent = {
      id: newId,
      title: value.title,
      category: value.category,
      date: value.date,
      capacity: value.capacity ?? 50,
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
    const index = events.findIndex((item) => item.id === req.params.id);

    if (index === -1) {
      return res
        .status(404)
        .json({ error: `Event with id '${req.params.id}' not found` });
    }

    const { error, value } = validateEventPayload(req.body);
    if (error) {
      return res.status(400).json({ error });
    }

    const updatedEvent = {
      ...events[index],
      title: value.title,
      category: value.category,
      date: value.date,
      capacity: value.capacity ?? events[index].capacity ?? 50,
      id: events[index].id,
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
    // TODO: Delete matching event, save to disk, and return 200 confirmation
    const events = await readEventsFromDisk();
    const index = events.findIndex((item) => item.id === req.params.id);

    if (index === -1) {
      return res
        .status(404)
        .json({ error: `Event with id '${req.params.id}' not found` });
    }

    const [deletedEvent] = events.splice(index, 1);
    await writeEventsToDisk(events);

    res
      .status(200)
      .json({ message: "Event deleted successfully", event: deletedEvent });
  } catch (error) {
    next(error);
  }
}
