/**
 * Scratch2Build — Week 7 Assignment #7
 * File: routes/eventRoutes.js
 *
 * INSTRUCTIONS:
 * Map the 5 RESTful endpoints below to their corresponding controller functions:
 * - GET    /      -> getAllEvents
 * - GET    /:id   -> getEventById
 * - POST   /      -> createEvent
 * - PUT    /:id   -> updateEvent
 * - DELETE /:id   -> deleteEvent
 */

import { Router } from "express";
import {
  getAllEvents,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent,
} from "../controllers/eventController.js";

const router = Router();

// TODO: Define the 5 RESTful routes on `router`
router.get("/", getAllEvents);
router.get("/:id", getEventById);
router.post("/", createEvent);
router.put("/:id", updateEvent);
router.delete("/:id", deleteEvent);


export default router;
