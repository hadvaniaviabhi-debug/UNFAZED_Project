const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    password: {
      type: String,
      required: true,
      minlength: 6,
    },

    role: {
      type: String,
      default: "therapist",
    },
    phone: {
  type: String,
  default: "",
},

qualification: {
  type: String,
  default: "",
},

specialization: {
  type: String,
  default: "",
},

clinicName: {
  type: String,
  default: "",
},

clinicAddress: {
  type: String,
  default: "",
},
slug: {
  type: String,
  unique: true,
  sparse: true,
  lowercase: true,
  trim: true,
},
resetPasswordToken: {
  type: String,
  default: undefined,
},

resetPasswordExpires: {
  type: Date,
  default: undefined,
},
  },
  { timestamps: true }
);

userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;

  this.password = await bcrypt.hash(this.password, 10);
});

userSchema.methods.comparePassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model("User", userSchema);