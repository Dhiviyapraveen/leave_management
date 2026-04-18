const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const JWT_SECRET = process.env.JWT_SECRET || "SECRET_KEY";

const sanitizeUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  managerId: user.managerId,
  leaveBalance: user.leaveBalance,
  createdAt: user.createdAt
});

const signToken = (user) =>
  jwt.sign(
    {
      id: user._id,
      role: user.role,
      managerId: user.managerId
    },
    JWT_SECRET,
    { expiresIn: "1d" }
  );

const validateManager = async (managerId) => {
  if (!managerId) {
    return null;
  }

  const manager = await User.findById(managerId);

  if (!manager || manager.role !== "manager") {
    return false;
  }

  return manager;
};

exports.registerAdmin = async (req, res) => {
  try {
    const adminExists = await User.exists({ role: "admin" });

    if (adminExists) {
      return res.status(400).json({
        message: "Admin already exists. Please login."
      });
    }

    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: "Name, email and password are required" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role: "admin"
    });

    const token = signToken(user);

    res.status(201).json({
      message: "Admin account created",
      token,
      user: sanitizeUser(user)
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.createUser = async (req, res) => {
  try {
    const { name, email, password, role, managerId } = req.body;

    if (!name || !email || !password || !role) {
      return res.status(400).json({ message: "Name, email, password and role are required" });
    }

    if (!["manager", "employee"].includes(role)) {
      return res.status(400).json({ message: "Admin can only create managers or employees" });
    }

    const exists = await User.findOne({ email });

    if (exists) {
      return res.status(400).json({ message: "User already exists" });
    }

    let assignedManagerId = null;

    if (role === "employee") {
      const manager = await validateManager(managerId);

      if (manager === false) {
        return res.status(400).json({ message: "Valid manager is required for employee" });
      }

      assignedManagerId = manager._id;
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role,
      managerId: assignedManagerId
    });

    res.status(201).json({
      message: `${role} created successfully`,
      user: sanitizeUser(user)
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.assignManager = async (req, res) => {
  try {
    const { id } = req.params;
    const { managerId } = req.body;

    const employee = await User.findById(id);

    if (!employee || employee.role !== "employee") {
      return res.status(404).json({ message: "Employee not found" });
    }

    if (!managerId) {
      return res.status(400).json({ message: "Manager is required" });
    }

    const manager = await validateManager(managerId);

    if (!manager) {
      return res.status(400).json({ message: "Valid manager is required" });
    }

    employee.managerId = manager._id;
    await employee.save();

    res.json({
      message: "Manager assigned successfully",
      user: sanitizeUser(employee)
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getUsers = async (_req, res) => {
  try {
    const users = await User.find()
      .select("-password")
      .populate("managerId", "name email role")
      .sort({ createdAt: -1 });

    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getManagers = async (_req, res) => {
  try {
    const managers = await User.find({ role: "manager" })
      .select("name email role")
      .sort({ name: 1 });

    res.json(managers);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getMyTeam = async (req, res) => {
  try {
    const employees = await User.find({
      role: "employee",
      managerId: req.user.id
    })
      .select("-password")
      .sort({ name: 1 });

    res.json(employees);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id)
      .select("-password")
      .populate("managerId", "name email role");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(400).json({ message: "User not found" });
    }

    const match = await bcrypt.compare(password, user.password);

    if (!match) {
      return res.status(400).json({ message: "Invalid password" });
    }

    const token = signToken(user);

    res.json({
      token,
      user: sanitizeUser(user)
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
