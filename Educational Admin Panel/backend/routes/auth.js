const express = require("express");
const router = express.Router();
const {
  loginUser,
  registerUser,
  getMe,
} = require("../controllers/authController");
const { protect } = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");

// @route   POST /api/auth/login
// @desc    Login user
// @access  Public
router.post("/login", loginUser);

// @route   POST /api/auth/register
// @desc    Register new user (Super Admin only)
// @access  Private
router.post("/register", protect, authorize("Super Admin"), registerUser);

// @route   GET /api/auth/me
// @desc    Get current logged in user
// @access  Private
router.get("/me", protect, getMe);

// @route   POST /api/auth/logout
// @desc    Logout user (optional - mainly handled on frontend)
// @access  Public
router.post("/logout", (req, res) => {
  res.json({ message: "User logged out successfully" });
});

module.exports = router;
