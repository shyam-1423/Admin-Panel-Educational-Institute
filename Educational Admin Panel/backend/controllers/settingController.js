const Setting = require("../models/Setting");

// @desc    Get settings
// @route   GET /api/settings
// @access  Private
const getSettings = async (req, res) => {
  try {
    let settings = await Setting.findOne();

    if (!settings) {
      // Create default settings if none exist
      settings = await Setting.create({
        instituteName: "Your Institute Name",
        logo: "",
        contactInfo: {
          phone: "+1234567890",
          email: "info@institute.com",
          address: "Your Institute Address",
        },
      });
    }

    res.json(settings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update settings
// @route   PUT /api/settings
// @access  Private (Super Admin only)
const updateSettings = async (req, res) => {
  try {
    let settings = await Setting.findOne();

    if (settings) {
      settings = await Setting.findByIdAndUpdate(settings._id, req.body, {
        new: true,
        runValidators: true,
      });
    } else {
      settings = await Setting.create(req.body);
    }

    res.json(settings);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

module.exports = {
  getSettings,
  updateSettings,
};
