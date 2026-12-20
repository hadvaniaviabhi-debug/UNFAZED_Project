
const mongoose = require("mongoose");

const clientSchema = new mongoose.Schema(
  {
    therapist: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      lowercase: true,
      trim: true,
      default: "",
    },

    phone: {
      type: String,
      required: true,
      trim: true,
    },

    age: {
      type: Number,
      default: null,
    },

    gender: {
      type: String,
      default: "",
    },

    notes: {
      type: String,
      default: "",
    },

    // Intake Form
    emergencyContact: {
      type: String,
      default: "",
    },

    reasonForVisit: {
      type: String,
      default: "",
    },

    medicalHistory: {
      type: String,
      default: "",
    },

    // Digital Consent
    consentGiven: {
      type: Boolean,
      default: false,
    },

    consentDate: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Client", clientSchema);
