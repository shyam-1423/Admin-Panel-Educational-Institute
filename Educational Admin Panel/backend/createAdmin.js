const mongoose = require("mongoose");
const User = require("./models/User");
require("dotenv").config();

const createAdmin = async () => {
  try {
    console.log("Connecting to MongoDB...");
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB");

    // Delete any existing admin
    const deletedUser = await User.deleteOne({ email: "admin@admin.com" });
    console.log("Deleted existing admin users:", deletedUser.deletedCount);

    // Create Super Admin
    const admin = await User.create({
      name: "Super Admin",
      email: "admin@admin.com",
      password: "admin123",
      role: "Super Admin",
    });

    console.log("Super Admin created successfully:");
    console.log("ID:", admin._id);
    console.log("Email:", admin.email);
    console.log("Role:", admin.role);
  } catch (error) {
    console.error("Error creating admin:", error.message);
  } finally {
    await mongoose.connection.close();
    process.exit();
  }
};

createAdmin();
