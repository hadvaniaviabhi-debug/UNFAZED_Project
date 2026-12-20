
const mongoose = require("mongoose");

const availabilitySchema = new mongoose.Schema(
  {
    therapist: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    weeklySchedule: [
      {
        day: {
          type: String,
          enum: [
            "Monday",
            "Tuesday",
            "Wednesday",
            "Thursday",
            "Friday",
            "Saturday",
            "Sunday",
          ],
          required: true,
        },

        isAvailable: {
          type: Boolean,
          default: false,
        },

        startTime: {
          type: String,
          default: "09:00",
        },

        endTime: {
          type: String,
          default: "17:00",
        },
      },
    ],

    sessionDurations: {
      type: [Number],
      default: [30, 45, 60, 90],
    },

    bufferTime: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Availability", availabilitySchema);
