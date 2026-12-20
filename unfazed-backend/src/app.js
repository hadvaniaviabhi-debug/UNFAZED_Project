
const express = require("express");
const cors = require("cors");

const profileRoutes = require("./routes/profileRoutes");
const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const clientRoutes = require("./routes/clientRoutes");
const appointmentRoutes = require("./routes/appointmentRoutes");
const paymentRoutes = require("./routes/paymentRoutes");
const availabilityRoutes = require("./routes/availabilityRoutes");
const sessionNoteRoutes = require("./routes/sessionNoteRoutes");

require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());

// Connect MongoDB
connectDB();

// Home Route
app.get("/", (req, res) => {
  res.send("UNFAZED Backend is Running!");
});

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/clients", clientRoutes);
app.use("/api/appointments", appointmentRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/availability", availabilityRoutes);
app.use("/api/session-notes", sessionNoteRoutes);

module.exports = app;
