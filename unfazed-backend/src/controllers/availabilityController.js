
const Availability = require("../models/Availability");

// Get therapist availability
exports.getAvailability = async (req, res) => {
  try {
    let availability = await Availability.findOne({
      therapist: req.userId,
    });

    if (!availability) {
      availability = await Availability.create({
        therapist: req.userId,
        weeklySchedule: [],
      });
    }

    res.status(200).json(availability);
  } catch (error) {
    res.status(500).json({
      message: "Error fetching availability",
      error: error.message,
    });
  }
};

// Update therapist availability
exports.updateAvailability = async (req, res) => {
  try {
    const { weeklySchedule, sessionDurations, bufferTime } = req.body;

    if (
      bufferTime !== undefined &&
      (!Number.isInteger(bufferTime) || bufferTime < 0)
    ) {
      return res.status(400).json({
        message: "Buffer time must be a non-negative whole number",
      });
    }

    if (
      sessionDurations !== undefined &&
      (!Array.isArray(sessionDurations) ||
        sessionDurations.length === 0 ||
        !sessionDurations.every((duration) =>
          [30, 45, 60, 90].includes(duration)
        ))
    ) {
      return res.status(400).json({
        message: "Session durations must be 30, 45, 60, or 90 minutes",
      });
    }

    const availability = await Availability.findOneAndUpdate(
      { therapist: req.userId },
      {
        $set: {
          ...(weeklySchedule !== undefined && { weeklySchedule }),
          ...(sessionDurations !== undefined && { sessionDurations }),
          ...(bufferTime !== undefined && { bufferTime }),
        },
        $setOnInsert: {
          therapist: req.userId,
        },
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      }
    );

    res.status(200).json({
      message: "Availability updated successfully",
      availability,
    });
  } catch (error) {
    res.status(500).json({
      message: "Error updating availability",
      error: error.message,
    });
  }
};
