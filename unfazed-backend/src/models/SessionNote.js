
const mongoose = require("mongoose");

const sessionNoteSchema = new mongoose.Schema(
  {
    therapist: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    client: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Client",
      required: true,
    },

    appointment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Appointment",
      default: null,
    },

    title: {
      type: String,
      trim: true,
      default: "Session Note",
    },

    content: {
      type: String,
      default: "",
    },

    template: {
      type: String,
      enum: ["General", "SOAP", "DAP"],
      default: "General",
    },

    visibility: {
      type: String,
      enum: ["Private", "Shared"],
      default: "Private",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("SessionNote", sessionNoteSchema);
