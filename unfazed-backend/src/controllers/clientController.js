
const Client = require("../models/Client");

// Add New Client
const addClient = async (req, res) => {
  try {
    const {
      name,
      email,
      phone,
      age,
      gender,
      notes,
      emergencyContact,
      reasonForVisit,
      medicalHistory,
      consentGiven,
    } = req.body;

    if (!name || !phone) {
      return res.status(400).json({
        message: "Client name and phone are required",
      });
    }

    const client = await Client.create({
      therapist: req.userId,
      name,
      email,
      phone,
      age,
      gender,
      notes,
      emergencyContact,
      reasonForVisit,
      medicalHistory,
      consentGiven: consentGiven === true,
      consentDate: consentGiven === true ? new Date() : null,
    });

    res.status(201).json({
      message: "Client added successfully",
      client,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// Get All Clients
const getClients = async (req, res) => {
  try {
    const clients = await Client.find({
      therapist: req.userId,
    }).sort({ createdAt: -1 });

    res.json({
      message: "Clients fetched successfully",
      clients,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// Get Single Client
const getClientById = async (req, res) => {
  try {
    const client = await Client.findOne({
      _id: req.params.id,
      therapist: req.userId,
    });

    if (!client) {
      return res.status(404).json({
        message: "Client not found",
      });
    }

    res.json({
      message: "Client fetched successfully",
      client,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// Update Client
const updateClient = async (req, res) => {
  try {
    const {
      name,
      email,
      phone,
      age,
      gender,
      notes,
      emergencyContact,
      reasonForVisit,
      medicalHistory,
      consentGiven,
    } = req.body;

    const client = await Client.findOne({
      _id: req.params.id,
      therapist: req.userId,
    });

    if (!client) {
      return res.status(404).json({
        message: "Client not found",
      });
    }

    client.name = name ?? client.name;
    client.email = email ?? client.email;
    client.phone = phone ?? client.phone;
    client.age = age ?? client.age;
    client.gender = gender ?? client.gender;
    client.notes = notes ?? client.notes;

    client.emergencyContact =
      emergencyContact ?? client.emergencyContact;

    client.reasonForVisit =
      reasonForVisit ?? client.reasonForVisit;

    client.medicalHistory =
      medicalHistory ?? client.medicalHistory;

    if (consentGiven !== undefined) {
      client.consentGiven = consentGiven === true;
      client.consentDate =
        consentGiven === true ? new Date() : null;
    }

    const updatedClient = await client.save();

    res.json({
      message: "Client updated successfully",
      client: updatedClient,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// Delete Client
const deleteClient = async (req, res) => {
  try {
    const client = await Client.findOneAndDelete({
      _id: req.params.id,
      therapist: req.userId,
    });

    if (!client) {
      return res.status(404).json({
        message: "Client not found",
      });
    }

    res.json({
      message: "Client deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

module.exports = {
  addClient,
  getClients,
  getClientById,
  updateClient,
  deleteClient,
};
