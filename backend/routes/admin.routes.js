// routes/admin.routes.js
const express = require("express");
const router = express.Router();
console.log("✅ Admin routes file loaded");
const verifyAdmin = require("../middleware/auth.middleware");
const adminController = require("../controllers/admin.controller");

// Dashboard API
router.get(
  "/dashboard/summary",
  verifyAdmin,
  adminController.getDashboardSummary,
);

module.exports = router;
