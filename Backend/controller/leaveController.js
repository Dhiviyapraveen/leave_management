const Leave = require("../models/Leave");
const User = require("../models/User");

const DAY_IN_MS = 1000 * 60 * 60 * 24;
const ALLOWED_STATUSES = ["approved", "rejected"];

const calculateDays = (fromDate, toDate) => {
  const from  = new Date(fromDate);
  const to = new Date(toDate);

  if (Number.isNaN(from.getTime()) || Number.isNaN(to.getTime())) {
    return null;
  }

  if (to < from) {
    return -1;
  }

  return Math.floor((to - from) / DAY_IN_MS) + 1;
};

exports.applyLeave = async (req, res) => {
  try {
    if (req.user.role !== "employee") {
      return res.status(403).json({ message: "Only employees can apply for leave" });
    }

    const { type, fromDate, toDate, reason } = req.body;
    const employee = await User.findById(req.user.id);

    if (!employee) {
      return res.status(404).json({ message: "Employee not found" });
    }

    if (!employee.managerId) {
      return res.status(400).json({ message: "No manager assigned" });
    }

    if (!Object.prototype.hasOwnProperty.call(employee.leaveBalance.toObject(), type)) {
      return res.status(400).json({ message: "Invalid leave type" });
    }
    const today = new Date();    
    const days = calculateDays(today, toDate);
    
    
    if (days === null) {
      return res.status(400).json({ message: "Invalid leave dates" });
    }

    if (days <= 0) {
      return res.status(400).json({ message: "To date must be on or after from date" });
    }

    if (type === "sick" && days > 30) {
      return res.status(400).json({
        message: "Sick leave cannot exceed 30 days"
      });
    }

    if (employee.leaveBalance[type] < days) {
      return res.status(400).json({
        message: "Not enough leave balance"
      });
    }

    employee.leaveBalance[type] -= days;
    await employee.save();

    const leave = await Leave.create({
      employeeId: req.user.id,
      managerId: employee.managerId,
      type,
      fromDate,
      toDate,
      reason,
      days
    });

    const populatedLeave = await Leave.findById(leave._id)
      .populate("employeeId", "name email role")
      .populate("managerId", "name email role");

    res.status(201).json({ message: "Leave applied", leave: populatedLeave });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getLeaves = async (req, res) => {
  try {
    let query = {};

    if (req.user.role === "employee") {
      query = { employeeId: req.user.id };
    } else if (req.user.role === "manager") {
      query = { managerId: req.user.id };
    }

    const leaves = await Leave.find(query)
      .populate("employeeId", "name email role")
      .populate("managerId", "name email role")
      .sort({ createdAt: -1 });

    res.json(leaves);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateLeaveStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!ALLOWED_STATUSES.includes(status)) {
      return res.status(400).json({ message: "Status must be approved or rejected" });
    }

    const leave = await Leave.findById(id);

    if (!leave) {
      return res.status(404).json({ message: "Leave request not found" });
    }

    if (
      req.user.role === "manager" &&
      String(leave.managerId) !== String(req.user.id)
    ) {
      return res.status(403).json({ message: "You can only manage your team leaves" });
    }

    if (leave.status !== "pending") {
      return res.status(400).json({ message: "Only pending leaves can be updated" });
    }

    leave.status = status;
    await leave.save();

    if (status === "rejected") {
      const employee = await User.findById(leave.employeeId);

      if (employee) {
        employee.leaveBalance[leave.type] += leave.days;
        await employee.save();
      }
    }

    const populatedLeave = await Leave.findById(leave._id)
      .populate("employeeId", "name email role")
      .populate("managerId", "name email role");

    res.json({
      message: `Leave ${status} successfully`,
      leave: populatedLeave
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.cancelLeave = async (req, res) => {
  try {
    const { id } = req.params;

    if (req.user.role !== "employee") {
      return res.status(403).json({ message: "Only employees can cancel leave" });
    }

    const leave = await Leave.findById(id);

    if (!leave) {
      return res.status(404).json({ message: "Leave request not found" });
    }

    if (String(leave.employeeId) !== String(req.user.id)) {
      return res.status(403).json({ message: "You can only cancel your own leave" });
    }

    if (!["pending", "approved"].includes(leave.status)) {
      return res.status(400).json({ message: "Only pending or approved leaves can be cancelled" });
    }

    leave.status = "cancelled";
    await leave.save();

    const employee = await User.findById(leave.employeeId);

    if (employee) {
      employee.leaveBalance[leave.type] += leave.days;
      await employee.save();
    }

    const populatedLeave = await Leave.findById(leave._id)
      .populate("employeeId", "name email role")
      .populate("managerId", "name email role");

    res.json({
      message: "Leave cancelled successfully",
      leave: populatedLeave
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
