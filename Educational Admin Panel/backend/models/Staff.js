const mongoose = require("mongoose");

const staffSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Please add staff name"],
      trim: true,
    },
    role: {
      type: String,
      required: [true, "Please add role"],
      enum: [
        "Branch Manager",
        "Faculty",
        "Accountant",
        "Counsellor",
        "Tele Caller",
        "Receptionist",
      ],
    },
    email: {
      type: String,
      required: [true, "Please add email"],
      unique: true,
      lowercase: true,
      match: [
        /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
        "Please add a valid email",
      ],
    },
    contact: {
      type: String,
      required: [true, "Please add contact number"],
      match: [/^[0-9]{10}$/, "Please add a valid 10-digit contact number"],
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Staff", staffSchema);
