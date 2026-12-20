
const express = require("express");
const router = express.Router();

const {
  createSessionNote,
  getSessionNotes,
  updateSessionNote,
  deleteSessionNote,
} = require("../controllers/sessionNoteController");

const protect = require("../middleware/authMiddleware");

router.post("/", protect, createSessionNote);
router.get("/", protect, getSessionNotes);
router.put("/:id", protect, updateSessionNote);
router.delete("/:id", protect, deleteSessionNote);

module.exports = router;
