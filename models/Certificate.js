const mongoose = require("mongoose");

const certificateSchema = new mongoose.Schema(
  {
    certificateId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true
    },

    recipientName: {
      type: String,
      required: true,
      trim: true
    },

    programme: {
      type: String,
      required: true,
      trim: true
    },

    issueDate: {
      type: Date,
      required: true,
      default: Date.now
    },

    status: {
      type: String,
      enum: ["valid", "revoked"],
      default: "valid"
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("Certificate", certificateSchema);