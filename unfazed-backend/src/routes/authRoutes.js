
const express = require("express");

const router = express.Router();

const {
  registerUser,
  loginUser,
} = require("../controllers/authController");

const protect = require("../middleware/authMiddleware");

// Register API
router.post("/register", registerUser);

// Login API
router.post("/login", loginUser);

// Protected Test API
router.get("/profile", protect, (req, res) => {
  res.json({
    message: "Protected API accessed successfully!",
    userId: req.userId,
  });
});

module.exports = router;
