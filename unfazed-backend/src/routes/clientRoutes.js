
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
  addClient,
  getClients,
  getClientById,
  updateClient,
  deleteClient,
} = require("../controllers/clientController");

// Add New Client
router.post("/", protect, addClient);

// Get All Clients
router.get("/", protect, getClients);

// Get Single Client
router.get("/:id", protect, getClientById);

// Update Client
router.put("/:id", protect, updateClient);

// Delete Client
router.delete("/:id", protect, deleteClient);

module.exports = router;
