
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
  addAppointment,
  getAppointments,
  getAppointmentById,
  updateAppointment,
  deleteAppointment,
} = require("../controllers/appointmentController");

// Add Appointment
router.post("/", protect, addAppointment);

// Get All Appointments
router.get("/", protect, getAppointments);

// Get Single Appointment
router.get("/:id", protect, getAppointmentById);

// Update Appointment
router.put("/:id", protect, updateAppointment);

// Delete Appointment
router.delete("/:id", protect, deleteAppointment);

module.exports = router;
