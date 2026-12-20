
const express = require("express");

const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
  getProfile,
  updateProfile,
  getPublicProfile,
} = require("../controllers/profileController");

// Public Therapist Profile
router.get("/public/:slug", getPublicProfile);

// Private Profile
router.get("/", protect, getProfile);

// Update Profile
router.put("/", protect, updateProfile);

module.exports = router;
