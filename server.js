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

// TODO (Step 1): Add built-in JSON body-parsing middleware (`app.use(express.json())`)
app.use(express.json());

// TODO (Step 2): Add custom request-logger middleware logging ISO timestamp, method, and URL
// Remember: Do NOT forget `next()`, or every request will hang!
 export function requestLogger (req,res,next){
  const starttime=Date.now();
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] ${req.method} ${req.originalUrl}`);
  next();
}
app.use(requestLogger);
// TODO (Step 3): Mount `eventRoutes` at `/api/events`
app.use("/api/events", eventRoutes);

// Health check route (Pre-built for quick verification)
app.get("/api/health", (req, res) => {
  res.status(200).json({ status: "ok", port: PORT });
});

// Centralized 500 error-handling middleware (Must keep 4 parameters: err, req, res, next)
app.use((err, req, res, next) => {
  console.error("[SERVER ERROR]:", err.message);
  res.status(500).json({ error: "Internal Server Error" });
});

app.listen(PORT, () => {
  console.log(`Event API running on http://localhost:${PORT}`);
});
