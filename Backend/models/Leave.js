const mongoose = require("mongoose");

const leaveSchema = new mongoose.Schema({
  employeeId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },

  managerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },

  type: {
    type: String,
    enum: ["wfh", "casual", "sick"],
    required: true
  },

  fromDate: { type: Date, required: true },
  toDate: { type: Date, required: true },

  reason: { type: String },

  days: { type: Number, required: true },

  status: {
    type: String,
    enum: ["pending", "approved", "rejected", "cancelled"],
    default: "pending"
  }
}, { timestamps: true });

module.exports = mongoose.model("Leave", leaveSchema);
