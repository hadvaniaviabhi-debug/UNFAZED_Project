
const SessionNote = require("../models/SessionNote");

// Create Session Note
exports.createSessionNote = async (req, res) => {
  try {
    const {
      client,
      appointment,
      title,
      content,
      template,
      visibility,
    } = req.body;

    const note = await SessionNote.create({
      therapist: req.userId,
      client,
      appointment: appointment || null,
      title,
      content,
      template: template || "General",
      visibility: visibility || "Private",
    });

    res.status(201).json({
      message: "Session note created successfully",
      note,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// Get all Session Notes
exports.getSessionNotes = async (req, res) => {
  try {
    const notes = await SessionNote.find({
      therapist: req.userId,
    })
      .populate("client", "name email phone")
      .sort({ createdAt: -1 });

    res.status(200).json(notes);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// Update Session Note
exports.updateSessionNote = async (req, res) => {
  try {
    const {
      client,
      appointment,
      title,
      content,
      template,
      visibility,
    } = req.body;

    const updateData = {
      client,
      appointment: appointment || null,
      title,
      content,
      template,
      visibility,
    };

    Object.keys(updateData).forEach((key) => {
      if (updateData[key] === undefined) {
        delete updateData[key];
      }
    });

    const note = await SessionNote.findOneAndUpdate(
      {
        _id: req.params.id,
        therapist: req.userId,
      },
      updateData,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!note) {
      return res.status(404).json({
        message: "Session note not found",
      });
    }

    res.status(200).json({
      message: "Session note updated successfully",
      note,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// Delete Session Note
exports.deleteSessionNote = async (req, res) => {
  try {
    const note = await SessionNote.findOneAndDelete({
      _id: req.params.id,
      therapist: req.userId,
    });

    if (!note) {
      return res.status(404).json({
        message: "Session note not found",
      });
    }

    res.status(200).json({
      message: "Session note deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};
