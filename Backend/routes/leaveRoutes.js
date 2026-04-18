const express = require("express");
const router = express.Router();

const {
  applyLeave,
  getLeaves,
  updateLeaveStatus,
  cancelLeave
} = require("../controller/leaveController");
const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

router.get("/", protect, getLeaves);
router.post("/", protect, applyLeave);
router.patch("/:id/status", protect, authorizeRoles("manager", "admin"), updateLeaveStatus);
router.patch("/:id/cancel", protect, cancelLeave);

module.exports = router;
