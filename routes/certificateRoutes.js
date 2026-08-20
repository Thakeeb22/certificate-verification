const express = require("express");

const {
  createCertificate,
  verifyCertificate,
  getAllCertificates,
  getCertificateById,
  searchCertificates,
  revokeCertificate,
  deleteCertificate,
  createBulkCertificates
} = require("../controllers/certificateController");

const protect = require("../middleware/authMiddleware");

const router = express.Router();


// =====================================
// PUBLIC VERIFICATION
// =====================================

router.get(
  "/verify/:certificateId",
  verifyCertificate
);


// =====================================
// PROTECTED ADMIN ROUTES
// =====================================

// Get all certificates
router.get(
  "/",
  protect,
  getAllCertificates
);


// Search certificates
router.get(
  "/search",
  protect,
  searchCertificates
);


// Get certificate by MongoDB ID
router.get(
  "/admin/:id",
  protect,
  getCertificateById
);


// Create certificate
router.post(
  "/",
  protect,
  createCertificate
);

// create bulk certificate
router.post(
  "/bulk",
  protect,
  createBulkCertificates
);

// Revoke certificate
router.patch(
  "/admin/:id/revoke",
  protect,
  revokeCertificate
);


// Delete certificate
router.delete(
  "/admin/:id",
  protect,
  deleteCertificate
);


module.exports = router;