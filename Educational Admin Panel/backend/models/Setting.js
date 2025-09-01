const mongoose = require("mongoose");

const settingSchema = new mongoose.Schema(
  {
    instituteName: {
      type: String,
      required: [true, "Please add institute name"],
      trim: true,
    },
    logo: {
      type: String,
      default: "",
    },
    contactInfo: {
      phone: {
        type: String,
        required: [true, "Please add phone number"],
      },
      email: {
        type: String,
        required: [true, "Please add email"],
        lowercase: true,
      },
      address: {
        type: String,
        required: [true, "Please add address"],
      },
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Setting", settingSchema);
