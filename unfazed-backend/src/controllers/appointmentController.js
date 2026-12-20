
const Appointment = require("../models/Appointment");
const Client = require("../models/Client");

// Add Appointment
const addAppointment = async (req, res) => {
  try {
    const { client, date, time, duration, sessionNotes } = req.body;

    if (!client || !date || !time) {
      return res.status(400).json({
        message: "Client, date and time are required.",
      });
    }

    // Check client belongs to logged-in therapist
    const existingClient = await Client.findOne({
      _id: client,
      therapist: req.userId,
    });

    if (!existingClient) {
      return res.status(404).json({
        message: "Client not found.",
      });
    }

    const appointment = await Appointment.create({
      therapist: req.userId,
      client,
      date,
      time,
      duration,
      sessionNotes,
    });

    res.status(201).json({
      message: "Appointment added successfully!",
      appointment,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// Get All Appointments
const getAppointments = async (req, res) => {
  try {
    const appointments = await Appointment.find({
      therapist: req.userId,
    })
      .populate("client", "name email phone")
      .sort({ date: 1 });

    res.status(200).json({
      message: "Appointments fetched successfully!",
      appointments,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// Get Single Appointment
const getAppointmentById = async (req, res) => {
  try {
    const appointment = await Appointment.findOne({
      _id: req.params.id,
      therapist: req.userId,
    }).populate("client", "name email phone");

    if (!appointment) {
      return res.status(404).json({
        message: "Appointment not found.",
      });
    }

    res.status(200).json({
      appointment,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// Update Appointment
const updateAppointment = async (req, res) => {
  try {
    const { client, date, time, duration, status, sessionNotes } = req.body;

    if (client) {
      const existingClient = await Client.findOne({
        _id: client,
        therapist: req.userId,
      });

      if (!existingClient) {
        return res.status(404).json({
          message: "Client not found.",
        });
      }
    }

    const appointment = await Appointment.findOneAndUpdate(
      {
        _id: req.params.id,
        therapist: req.userId,
      },
      {
        client,
        date,
        time,
        duration,
        status,
        sessionNotes,
      },
      {
        new: true,
        runValidators: true,
      }
    ).populate("client", "name email phone");

    if (!appointment) {
      return res.status(404).json({
        message: "Appointment not found.",
      });
    }

    res.status(200).json({
      message: "Appointment updated successfully!",
      appointment,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// Delete Appointment
const deleteAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.findOneAndDelete({
      _id: req.params.id,
      therapist: req.userId,
    });

    if (!appointment) {
      return res.status(404).json({
        message: "Appointment not found.",
      });
    }

    res.status(200).json({
      message: "Appointment deleted successfully!",
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

module.exports = {
  addAppointment,
  getAppointments,
  getAppointmentById,
  updateAppointment,
  deleteAppointment,
};
