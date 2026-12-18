/**
 * Scratch2Build — Week 7 Assignment #7
 * File: server.js
 *
 * INSTRUCTIONS:
 * 1. Register `express.json()` middleware so `req.body` is parsed automatically.
 * 2. Write a custom request-logger middleware that prints:
 *    `[<ISO_TIMESTAMP>] <METHOD> <ORIGINAL_URL>` and calls `next()`.
 * 3. Mount `eventRoutes` at `/api/events`.
 * 4. Keep the 4-argument centralized error handler at the bottom.
 */

import express from "express";
import eventRoutes from "./routes/eventRoutes.js";

const app = express();
const PORT = process.env.PORT || 8000;

app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`);
  next(); 
});

app.use(express.json());

// Mount the event router
app.use("/api/events", eventRoutes);

// Health check route (Pre-built for quick verification)
app.get("/api/health", (req, res) => {
  res.status(200).json({ status: "ok", port: PORT });
});

// Unknown routes -> 404 JSON
app.use((req, res) => {
  res.status(404).json({ error: `Route ${req.method} ${req.originalUrl} not found` });
});

// Centralized 500 error-handling middleware (Must keep 4 parameters: err, req, res, next)
app.use((err, req, res, next) => {
  // Malformed JSON body is the client's fault -> 400, not 500
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Invalid JSON in request body" });
  }
  console.error("[SERVER ERROR]:", err.message);
  res.status(500).json({ error: "Internal Server Error" });
});

app.listen(PORT, () => {
  console.log(`Event API running on http://localhost:${PORT}`);
});
