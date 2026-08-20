const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const dotenv = require("dotenv");
const path = require("path");
const adminRoutes = require("./routes/adminRoutes");

dotenv.config();

const certificateRoutes = require("./routes/certificateRoutes");


const app = express();

// ===============================
// Middleware
// ===============================

app.use(cors());
app.use(express.json());
app.use("/api/admin", adminRoutes);
console.log("Project directory:", __dirname);
console.log(
  "Public directory:",
  path.join(__dirname, "public")
);
console.log(
  "Verify JS:",
  path.join(__dirname, "public", "js", "verify.js")
);
console.log(
  "Output CSS:",
  path.join(__dirname, "public", "css", "output.css")
);
// Serve frontend files
app.use(express.static(path.join(__dirname, "public")));
app.use("/api/certificates", certificateRoutes);
app.use("/api/admin", adminRoutes);

app.get("/test-static", (req, res) => {
  res.send("Static routing is working!");
});

// Serve QR codes
app.use(
  "/qrcodes",
  express.static(path.join(__dirname, "qrcodes"))
);


// ===============================
// Basic API route
// ===============================

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Edulog Certificate Verification API is running",
  });
});


// ===============================
// Certificate API routes
// ===============================

app.use("/api/certificates", certificateRoutes);


// ===============================
// Certificate verification page
// ===============================

app.get("/verify/:certificateId", (req, res) => {
  res.sendFile(
    path.join(__dirname, "public", "verify.html")
  );
});


// ===============================
// 404 Handler
// ===============================

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
});


// ===============================
// Start Server
// ===============================

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {

    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB connected successfully");

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });

  } catch (error) {

    console.error(
      "MongoDB connection failed:",
      error.message
    );

    process.exit(1);
  }
};

startServer();