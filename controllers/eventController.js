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
 */
export async function getAllEvents(req, res, next) {
  try {
    let events = await readEventsFromDisk();

    if (req.query.track) {
      const targetTrack = String(req.query.track).trim().toLowerCase();
      events = events.filter(
        (item) => String(item.category || "").toLowerCase() === targetTrack
      );
    }

    if (req.query.search) {
      const keyword = String(req.query.search).trim().toLowerCase();
      events = events.filter((item) =>
        String(item.title || "").toLowerCase().includes(keyword)
      );
    }

    return res.status(200).json({ count: events.length, events });
  } catch (error) {
    next(error);
  }
}

/**
 * 2. GET /api/events/:id
 */
export async function getEventById(req, res, next) {
  try {
    const events = await readEventsFromDisk();
    const event = events.find((item) => item.id === req.params.id);

    if (!event) {
      return res.status(404).json({ error: "Event not found" });
    }

    return res.status(200).json(event);
  } catch (error) {
    next(error);
  }
}

/**
 * 3. POST /api/events
 */
export async function createEvent(req, res, next) {
  try {
    const { title, category, date, capacity } = req.body || {};

    if (
      !title ||
      typeof title !== "string" ||
      !category ||
      typeof category !== "string" ||
      !date ||
      typeof date !== "string"
    ) {
      return res.status(400).json({
        error: "Validation failed: title, category, and date are required",
      });
    }

    if (capacity !== undefined && (typeof capacity !== "number" || capacity <= 0)) {
      return res.status(400).json({
        error: "Validation failed: capacity must be a positive number",
      });
    }

    const events = await readEventsFromDisk();
    const newEvent = {
      id: `evt_${Date.now()}`,
      title: title.trim(),
      category: category.trim(),
      date: date.trim(),
      capacity: capacity || 50,
    };

    events.push(newEvent);
    await writeEventsToDisk(events);

    return res.status(201).json(newEvent);
  } catch (error) {
    next(error);
  }
}

/**
 * 4. PUT /api/events/:id
 */
export async function updateEvent(req, res, next) {
  try {
    const events = await readEventsFromDisk();
    const index = events.findIndex((item) => item.id === req.params.id);

    if (index === -1) {
      return res.status(404).json({ error: "Event not found" });
    }

    const { title, category, date, capacity } = req.body || {};

    if (
      !title ||
      typeof title !== "string" ||
      !category ||
      typeof category !== "string" ||
      !date ||
      typeof date !== "string"
    ) {
      return res.status(400).json({
        error: "Validation failed: title, category, and date are required",
      });
    }

    if (capacity !== undefined && (typeof capacity !== "number" || capacity <= 0)) {
      return res.status(400).json({
        error: "Validation failed: capacity must be a positive number",
      });
    }

    const updatedEvent = {
      ...events[index],
      title: title.trim(),
      category: category.trim(),
      date: date.trim(),
      capacity: capacity !== undefined ? capacity : events[index].capacity,
    };

    events[index] = updatedEvent;
    await writeEventsToDisk(events);

    return res.status(200).json(updatedEvent);
  } catch (error) {
    next(error);
  }
}

/**
 * 5. DELETE /api/events/:id
 */
export async function deleteEvent(req, res, next) {
  try {
    const events = await readEventsFromDisk();
    const index = events.findIndex((item) => item.id === req.params.id);

    if (index === -1) {
      return res.status(404).json({ error: "Event not found" });
    }

    const [deletedEvent] = events.splice(index, 1);
    await writeEventsToDisk(events);

    return res.status(200).json({
      message: "Event deleted",
      event: deletedEvent,
    });
  } catch (error) {
    next(error);
  }
}