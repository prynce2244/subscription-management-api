
require("dotenv").config();

const dns = require("node:dns");
dns.setServers(["8.8.8.8", "1.1.1.1"]);

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("../models/User");

const createAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    const fullName = process.env.ADMIN_NAME;
    const email = process.env.ADMIN_EMAIL?.toLowerCase().trim();
    const password = process.env.ADMIN_PASSWORD;

    if (!fullName || !email || !password) {
      throw new Error("Please provide ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD in .env");
    }

    if (password.length < 8) {
      throw new Error("Admin password must contain at least 8 characters.");
    }

    const existingAdmin = await User.findOne({ email });

    if (existingAdmin) {
  const hashedPassword = await bcrypt.hash(password, 12);

  existingAdmin.fullName = fullName;
  existingAdmin.password = hashedPassword;
  existingAdmin.role = "admin";

  await existingAdmin.save();

  console.log("Existing admin account and password updated successfully.");
} else {
      const hashedPassword = await bcrypt.hash(password, 12);

      await User.create({
        fullName,
        email,
        password: hashedPassword,
        role: "admin"
      });

      console.log("Admin account created successfully.");
    }

  } catch (error) {
    console.error("Admin creation failed:", error.message);
  } finally {
    await mongoose.disconnect();
  }
};

createAdmin();
