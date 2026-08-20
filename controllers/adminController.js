const Admin = require("../models/Admin");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");


// ===============================
// Admin Login
// ===============================

const loginAdmin = async (req, res) => {
  try {

    const { email, password } = req.body;


    // Validate input
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required."
      });
    }


    // Find admin
    const admin = await Admin.findOne({
      email: email.toLowerCase().trim()
    });


    if (!admin) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password."
      });
    }


    // Compare password
    const passwordMatch = await bcrypt.compare(
      password,
      admin.password
    );


    if (!passwordMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password."
      });
    }


    // Generate token
    const token = jwt.sign(
      {
        id: admin._id,
        email: admin.email
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "1d"
      }
    );


    res.status(200).json({
      success: true,
      message: "Login successful.",
      token,
      admin: {
        id: admin._id,
        name: admin.name,
        email: admin.email
      }
    });

  } catch (error) {

    console.error("Admin login error:", error);

    res.status(500).json({
      success: false,
      message: "Server error during login."
    });

  }
};


module.exports = {
  loginAdmin
};