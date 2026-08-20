const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const dotenv = require("dotenv");

const Admin = require("./models/Admin");

dotenv.config();


const createAdmin = async () => {

  try {

    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB connected.");


    const email = "admin@edulogglobalconsults.com";
    const password = "edulog123";
    const name = "Edulog Administrator";


    // Check if admin already exists
    const existingAdmin = await Admin.findOne({
      email
    });


    if (existingAdmin) {

      console.log("Admin already exists.");

      process.exit(0);
    }


    // Hash password
    const hashedPassword = await bcrypt.hash(
      password,
      12
    );


    // Create admin
    await Admin.create({
      name,
      email,
      password: hashedPassword
    });


    console.log("Admin created successfully.");
    console.log("Email:", email);
    console.log("Password:", password);


    process.exit(0);

  } catch (error) {

    console.error(
      "Failed to create admin:",
      error
    );

    process.exit(1);
  }
};


createAdmin();