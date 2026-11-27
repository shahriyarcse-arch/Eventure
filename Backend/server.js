require("dotenv").config();

const express = require("express");
const cors = require("cors");
const connectToDatabase = require("./database/db.js");

// Import route modules
const authRoutes = require("./routes/auth.js");
const eventRoutes = require("./routes/event.js");
const bookingRoutes = require("./routes/booking.js");
const analyticsRoutes = require("./routes/analytics.js");

// Import error handlers
const { notFound, errorHandler } = require("./middleware/errorMiddleware.js");

// Create Express application
const app = express();
const port = process.env.PORT || 5000;

// Connect to MongoDB
connectToDatabase();

// Security and Parsing Middlewares
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health Check API
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Eventure API is active and running.",
    version: "1.0.0",
    timestamp: new Date().toISOString(),
  });
});

// Mount Core API Routes
app.use("/api/auth", authRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/analytics", analyticsRoutes);

// Fallback & Centralized Error Handling
app.use(notFound);
app.use(errorHandler);

module.exports = app;

// Start HTTP Server
if (require.main === module) {
  app.listen(port, () => {
    console.log(`🚀 Eventure Backend is running on port ${port}.`);
    console.log(`📡 Health Check: http://localhost:${port}/`);
  });
}
