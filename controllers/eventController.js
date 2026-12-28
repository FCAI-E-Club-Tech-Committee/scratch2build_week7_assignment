import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_PATH = path.join(__dirname, "..", "data", "events.json");

const TEXT_FIELDS = ["title", "category", "date", "location"];

async function readEventsFromDisk() {
  const raw = await fs.readFile(DATA_PATH, "utf-8");
  return JSON.parse(raw);
}

async function writeEventsToDisk(events) {
  await fs.writeFile(DATA_PATH, JSON.stringify(events, null, 2), "utf-8");
}

// Returns an error message, or null if the event is valid
function validateEvent(event) {
  for (const field of TEXT_FIELDS) {
    if (typeof event[field] !== "string" || event[field].trim() === "") {
      return `${field} is required and must be a non-empty string`;
    }
  }
  if (!Number.isFinite(event.capacity) || event.capacity <= 0) {
    return "capacity is required and must be a positive number";
  }
  return null;
}

// GET /api/events (optional ?track= and ?search=)
export async function getAllEvents(req, res, next) {
  try {
    let events = await readEventsFromDisk();
    const { track, search } = req.query;

    // "track" is matched against the category field
    if (track) {
      const wanted = String(track).toLowerCase();
      events = events.filter((e) => e.category?.toLowerCase() === wanted);
    }
    if (search) {
      const term = String(search).toLowerCase();
      events = events.filter((e) => e.title?.toLowerCase().includes(term));
    }

    res.status(200).json({ count: events.length, events });
  } catch (error) {
    next(error);
  }
}

// GET /api/events/:id
export async function getEventById(req, res, next) {
  try {
    const events = await readEventsFromDisk();
    const event = events.find((e) => e.id === req.params.id);

    if (!event) {
      return res.status(404).json({ error: "Event not found" });
    }
    res.status(200).json(event);
  } catch (error) {
    next(error);
  }
}

// POST /api/events
export async function createEvent(req, res, next) {
  try {
    const { title, category, date, location, capacity } = req.body ?? {};
    const data = { title, category, date, location, capacity };

    const message = validateEvent(data);
    if (message) {
      return res.status(400).json({ error: message });
    }

    const events = await readEventsFromDisk();
    const newEvent = { id: `evt_${Date.now()}`, ...data };
    events.push(newEvent);
    await writeEventsToDisk(events);

    res.status(201).json(newEvent);
  } catch (error) {
    next(error);
  }
}

// PUT /api/events/:id
export async function updateEvent(req, res, next) {
  try {
    const events = await readEventsFromDisk();
    const index = events.findIndex((e) => e.id === req.params.id);

    if (index === -1) {
      return res.status(404).json({ error: "Event not found" });
    }

    // Fields that are not sent keep their old values
    const updated = { ...events[index], ...req.body, id: events[index].id };

    const message = validateEvent(updated);
    if (message) {
      return res.status(400).json({ error: message });
    }

    events[index] = updated;
    await writeEventsToDisk(events);

    res.status(200).json(updated);
  } catch (error) {
    next(error);
  }
}

// DELETE /api/events/:id
export async function deleteEvent(req, res, next) {
  try {
    const events = await readEventsFromDisk();
    const index = events.findIndex((e) => e.id === req.params.id);

    if (index === -1) {
      return res.status(404).json({ error: "Event not found" });
    }

    const [deleted] = events.splice(index, 1);
    await writeEventsToDisk(events);

    res.status(200).json({ message: "Event deleted", event: deleted });
  } catch (error) {
    next(error);
  }
}