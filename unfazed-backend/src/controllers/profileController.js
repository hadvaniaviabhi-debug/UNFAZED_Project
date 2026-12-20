
const User = require("../models/User");

// Get Therapist Profile
const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.userId).select("-password");

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    res.json({
      message: "Profile fetched successfully",
      user,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// Update Therapist Profile
const updateProfile = async (req, res) => {
  try {
    const {
      name,
      phone,
      qualification,
      specialization,
      clinicName,
      clinicAddress,
    } = req.body;

    const user = await User.findById(req.userId);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    user.name = name ?? user.name;
    if (name) {
  const baseSlug = name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

  user.slug = `${baseSlug}-${user._id.toString().slice(-6)}`;
}
    user.phone = phone ?? user.phone;
    user.qualification = qualification ?? user.qualification;
    user.specialization = specialization ?? user.specialization;
    user.clinicName = clinicName ?? user.clinicName;
    user.clinicAddress = clinicAddress ?? user.clinicAddress;

    const updatedUser = await user.save();

    res.json({
      message: "Profile updated successfully",
      user: {
        id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        phone: updatedUser.phone,
        qualification: updatedUser.qualification,
        specialization: updatedUser.specialization,
        clinicName: updatedUser.clinicName,
        clinicAddress: updatedUser.clinicAddress,
      },
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};
// Get Public Therapist Profile
const getPublicProfile = async (req, res) => {
  try {
    const user = await User.findOne({
      slug: req.params.slug,
      role: "therapist",
    }).select("-password -email");

    if (!user) {
      return res.status(404).json({
        message: "Therapist profile not found",
      });
    }

    res.json({
      message: "Public profile fetched successfully",
      profile: {
        name: user.name,
        qualification: user.qualification,
        specialization: user.specialization,
        clinicName: user.clinicName,
        clinicAddress: user.clinicAddress,
        slug: user.slug,
      },
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

module.exports = {
  getProfile,
  updateProfile,
  getPublicProfile,
};
