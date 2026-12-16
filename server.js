import express from "express";
import eventRoutes from "./routes/eventRoutes.js";

const app = express();
const PORT = process.env.PORT || 8000;

app.use(express.json());

app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`);
  next();
});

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