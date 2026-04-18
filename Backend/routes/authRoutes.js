const express = require("express");
const router = express.Router();
const {
  registerAdmin,
  createUser,
  assignManager,
  getUsers,
  getManagers,
  getMyTeam,
  getMe,
  login
} = require("../controller/authController");
const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

router.post("/register-admin", registerAdmin);
router.post("/login", login);
router.get("/me", protect, getMe);
router.get("/users", protect, authorizeRoles("admin"), getUsers);
router.get("/managers", protect, authorizeRoles("admin"), getManagers);
router.get("/my-team", protect, authorizeRoles("manager", "admin"), getMyTeam);
router.post("/users", protect, authorizeRoles("admin"), createUser);
router.patch("/users/:id/manager", protect, authorizeRoles("admin"), assignManager);

module.exports = router;
