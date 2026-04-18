const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },

  email: { type: String, required: true, unique: true },

  password: { type: String, required: true },

  role: {
    type: String,
    enum: ["admin", "manager", "employee"],
    default: "employee"
  },

  managerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    default: null
  },

  leaveBalance: {
    wfh: { type: Number, default: 10 },
    casual: { type: Number, default: 12 },
    sick: { type: Number, default: 12 }
  }
}, { timestamps: true });

module.exports = mongoose.model("User", userSchema);