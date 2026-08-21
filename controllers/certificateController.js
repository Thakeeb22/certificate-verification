const Certificate = require("../models/Certificate");
const QRCode = require("qrcode");
const path = require("path");
const fs = require("fs");

// Generate certificate ID
const generateCertificateId = async () => {
  const year = new Date().getFullYear();

  const prefix = `SSB-${year}-`;

  const latestCertificate = await Certificate.findOne({
    certificateId: {
      $regex: `^${prefix}`,
    },
  }).sort({ certificateId: -1 });

  let nextNumber = 1;

  if (latestCertificate) {
    const lastNumber = parseInt(
      latestCertificate.certificateId.split("-")[2],
      10,
    );

    nextNumber = lastNumber + 1;
  }

  return `${prefix}${String(nextNumber).padStart(3, "0")}`;
};

// Create certificate
const createCertificate = async (req, res) => {
  try {
    const { recipientName, programme, issueDate } = req.body;

    // Validate required fields
    if (!recipientName?.trim() || !programme?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Recipient name and programme are required.",
      });
    }

    // Generate certificate ID
    const certificateId = await generateCertificateId();

    // Create certificate
    const certificate = await Certificate.create({
      certificateId,
      recipientName: recipientName.trim(),
      programme: programme.trim(),
      issueDate: issueDate || new Date(),
      status: "valid",
    });

    // QR verification URL
    const verificationUrl = `${process.env.FRONTEND_URL}/verify/${certificateId}`;

    // QR directory
    const qrDirectory = path.join(__dirname, "../qrcodes");

    if (!fs.existsSync(qrDirectory)) {
      fs.mkdirSync(qrDirectory, { recursive: true });
    }

    // QR file path
    const qrFilePath = path.join(qrDirectory, `${certificateId}.png`);

    // Generate QR code
    await QRCode.toFile(qrFilePath, verificationUrl, {
      width: 500,
      margin: 2,
    });

    res.status(201).json({
      success: true,
      message: "Certificate created successfully.",

      certificate: {
        _id: certificate._id,
        certificateId: certificate.certificateId,
        recipientName: certificate.recipientName,
        programme: certificate.programme,
        issueDate: certificate.issueDate,
        status: certificate.status,
      },

      verificationUrl,

      qrCode: `${process.env.BASE_URL}/qrcodes/${certificateId}.png`,
    });
  } catch (error) {
    console.error("Create certificate error:", error);

    res.status(500).json({
      success: false,
      message: "Server error while creating certificate.",
    });
  }
};

// Verify certificate
const verifyCertificate = async (req, res) => {
  try {
    const { certificateId } = req.params;

    const certificate = await Certificate.findOne({
      certificateId: certificateId.toUpperCase(),
    });

    if (!certificate) {
      return res.status(404).json({
        success: false,
        status: "invalid",
        message: "Certificate could not be verified.",
      });
    }

    if (certificate.status === "revoked") {
      return res.status(200).json({
        success: true,
        status: "revoked",
        message: "This certificate has been revoked.",
        certificate: {
          certificateId: certificate.certificateId,
          recipientName: certificate.recipientName,
          programme: certificate.programme,
          issueDate: certificate.issueDate,
        },
      });
    }

    return res.status(200).json({
      success: true,
      status: "valid",
      message: "Certificate verified successfully.",
      certificate: {
        certificateId: certificate.certificateId,
        recipientName: certificate.recipientName,
        programme: certificate.programme,
        issueDate: certificate.issueDate,
      },
    });
  } catch (error) {
    console.error("Certificate verification error:", error);

    res.status(500).json({
      success: false,
      message: "Server error while verifying certificate.",
    });
  }
};

const getAllCertificates = async (req, res) => {
  try {
    const certificates = await Certificate.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: certificates.length,
      certificates,
    });
  } catch (error) {
    console.error("Get certificates error:", error);

    res.status(500).json({
      success: false,
      message: "Server error while fetching certificates.",
    });
  }
};

const getCertificateById = async (req, res) => {
  try {
    const certificate = await Certificate.findById(req.params.id);

    if (!certificate) {
      return res.status(404).json({
        success: false,
        message: "Certificate not found.",
      });
    }

    res.status(200).json({
      success: true,
      certificate,
    });
  } catch (error) {
    console.error("Get certificate error:", error);

    res.status(500).json({
      success: false,
      message: "Server error while fetching certificate.",
    });
  }
};

// Search certificates
const searchCertificates = async (req, res) => {
  try {
    const { q } = req.query;

    if (!q || !q.trim()) {
      return res.status(400).json({
        success: false,
        message: "Search query is required.",
      });
    }

    const searchTerm = q.trim();

    const certificates = await Certificate.find({
      $or: [
        {
          certificateId: {
            $regex: searchTerm,
            $options: "i",
          },
        },
        {
          recipientName: {
            $regex: searchTerm,
            $options: "i",
          },
        },
      ],
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: certificates.length,
      certificates,
    });
  } catch (error) {
    console.error("Search certificates error:", error);

    res.status(500).json({
      success: false,
      message: "Server error while searching certificates.",
    });
  }
};

// Revoke certificate
const revokeCertificate = async (req, res) => {
  try {
    const { id } = req.params;

    const certificate = await Certificate.findById(id);

    if (!certificate) {
      return res.status(404).json({
        success: false,
        message: "Certificate not found.",
      });
    }

    if (certificate.status === "revoked") {
      return res.status(400).json({
        success: false,
        message: "Certificate is already revoked.",
      });
    }

    certificate.status = "revoked";

    await certificate.save();

    res.status(200).json({
      success: true,
      message: "Certificate revoked successfully.",
      certificate: {
        certificateId: certificate.certificateId,
        status: certificate.status,
      },
    });
  } catch (error) {
    console.error("Revoke certificate error:", error);

    res.status(500).json({
      success: false,
      message: "Server error while revoking certificate.",
    });
  }
};

// Delete certificate
const deleteCertificate = async (req, res) => {
  try {
    const { id } = req.params;

    const certificate = await Certificate.findById(id);

    if (!certificate) {
      return res.status(404).json({
        success: false,
        message: "Certificate not found.",
      });
    }

    await Certificate.findByIdAndDelete(id);

    // Delete QR code if it exists
    const qrFilePath = path.join(
      __dirname,
      "../qrcodes",
      `${certificate.certificateId}.png`,
    );

    if (fs.existsSync(qrFilePath)) {
      fs.unlinkSync(qrFilePath);
    }

    res.status(200).json({
      success: true,
      message: "Certificate deleted successfully.",
    });
  } catch (error) {
    console.error("Delete certificate error:", error);

    res.status(500).json({
      success: false,
      message: "Server error while deleting certificate.",
    });
  }
};

// Create multiple certificates
const createBulkCertificates = async (req, res) => {
  try {
    const { participants, programme, issueDate } = req.body;

    // Validate participants
    if (!Array.isArray(participants) || participants.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Participants must be a non-empty array.",
      });
    }

    // Validate programme
    if (!programme || !programme.trim()) {
      return res.status(400).json({
        success: false,
        message: "Programme is required.",
      });
    }

    // Limit bulk creation
    if (participants.length > 100) {
      return res.status(400).json({
        success: false,
        message: "You can create a maximum of 100 certificates at once.",
      });
    }

    // Clean participant names
    const names = participants.map((name) =>
      typeof name === "string" ? name.trim() : "",
    );

    // Check for empty names
    if (names.some((name) => !name)) {
      return res.status(400).json({
        success: false,
        message: "Every participant must have a name.",
      });
    }

    // Get current certificate count
    const currentCount = await Certificate.countDocuments();

    const year = new Date().getFullYear();

    const createdCertificates = [];

    // QR directory
    const qrDirectory = path.join(__dirname, "../qrcodes");

    if (!fs.existsSync(qrDirectory)) {
      fs.mkdirSync(qrDirectory, { recursive: true });
    }

    // Create certificates one by one
    for (let i = 0; i < names.length; i++) {
      const number = String(currentCount + i + 1).padStart(3, "0");

      const certificateId = `SSB-${year}-${number}`;

      const certificate = await Certificate.create({
        certificateId,
        recipientName: names[i],
        programme: programme.trim(),
        issueDate: issueDate || new Date(),
        status: "valid",
      });

      // Verification URL
      const verificationUrl = `${process.env.FRONTEND_URL}/verify/${certificateId}`;

      // QR path
      const qrFilePath = path.join(qrDirectory, `${certificateId}.png`);

      // Generate QR
      await QRCode.toFile(qrFilePath, verificationUrl, {
        width: 500,
        margin: 2,
      });

      createdCertificates.push({
        _id: certificate._id,
        certificateId: certificate.certificateId,
        recipientName: certificate.recipientName,
        programme: certificate.programme,
        issueDate: certificate.issueDate,
        status: certificate.status,
        verificationUrl,
        qrCode: `${process.env.BASE_URL}/qrcodes/${certificateId}.png`,
      });
    }

    return res.status(201).json({
      success: true,
      message: `${createdCertificates.length} certificates created successfully.`,
      count: createdCertificates.length,
      certificates: createdCertificates,
    });
  } catch (error) {
    console.error("Bulk certificate creation error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while creating certificates.",
    });
  }
};

module.exports = {
  createCertificate,
  createBulkCertificates,
  verifyCertificate,
  getAllCertificates,
  getCertificateById,
  searchCertificates,
  revokeCertificate,
  deleteCertificate,
};
