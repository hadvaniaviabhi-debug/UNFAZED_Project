
const Payment = require("../models/Payment");
const Client = require("../models/Client");

// Add Payment
exports.addPayment = async (req, res) => {
  try {
    const { client, amount, date, paymentMethod, status, notes } = req.body;

    if (!client || amount === undefined || !date) {
      return res.status(400).json({
        message: "Client, amount and date are required",
      });
    }

    if (!Number.isFinite(Number(amount)) || Number(amount) <= 0) {
      return res.status(400).json({
        message: "Amount must be greater than zero",
      });
    }

    const clientExists = await Client.findOne({
      _id: client,
      therapist: req.userId,
    });

    if (!clientExists) {
      return res.status(404).json({
        message: "Client not found",
      });
    }

    const payment = await Payment.create({
      therapist: req.userId,
      client,
      amount: Number(amount),
      date,
      paymentMethod,
      status,
      notes,
    });

    res.status(201).json({
      message: "Payment added successfully",
      payment,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get All Payments
exports.getPayments = async (req, res) => {
  try {
    const payments = await Payment.find({
      therapist: req.userId,
    })
      .populate("client", "name email phone")
      .sort({ date: -1 });

    res.status(200).json({ payments });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get Single Payment
exports.getPaymentById = async (req, res) => {
  try {
    const payment = await Payment.findOne({
      _id: req.params.id,
      therapist: req.userId,
    }).populate("client", "name email phone");

    if (!payment) {
      return res.status(404).json({
        message: "Payment not found",
      });
    }

    res.status(200).json({ payment });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update Payment
exports.updatePayment = async (req, res) => {
  try {
    const { client, amount, date, paymentMethod, status, notes } = req.body;

    if (client) {
      const clientExists = await Client.findOne({
        _id: client,
        therapist: req.userId,
      });

      if (!clientExists) {
        return res.status(404).json({
          message: "Client not found",
        });
      }
    }

    if (amount !== undefined && (!Number.isFinite(Number(amount)) || Number(amount) <= 0)) {
      return res.status(400).json({
        message: "Amount must be greater than zero",
      });
    }

    const updateData = {};
    if (client !== undefined) updateData.client = client;
    if (amount !== undefined) updateData.amount = Number(amount);
    if (date !== undefined) updateData.date = date;
    if (paymentMethod !== undefined) updateData.paymentMethod = paymentMethod;
    if (status !== undefined) updateData.status = status;
    if (notes !== undefined) updateData.notes = notes;

    const payment = await Payment.findOneAndUpdate(
      {
        _id: req.params.id,
        therapist: req.userId,
      },
      updateData,
      { new: true, runValidators: true }
    ).populate("client", "name email phone");

    if (!payment) {
      return res.status(404).json({
        message: "Payment not found",
      });
    }

    res.status(200).json({
      message: "Payment updated successfully",
      payment,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete Payment
exports.deletePayment = async (req, res) => {
  try {
    const payment = await Payment.findOneAndDelete({
      _id: req.params.id,
      therapist: req.userId,
    });

    if (!payment) {
      return res.status(404).json({
        message: "Payment not found",
      });
    }

    res.status(200).json({
      message: "Payment deleted successfully",
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
