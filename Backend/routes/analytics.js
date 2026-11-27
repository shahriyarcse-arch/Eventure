const express = require("express");
const {
  getAdminOverview,
  getRevenueChart,
} = require("../controllers/analyticsController.js");
const { protect } = require("../middleware/authMiddleware.js");
const { adminOnly } = require("../middleware/adminMiddleware.js");

const router = express.Router();

router.get("/admin/overview", protect, adminOnly, getAdminOverview);
router.get("/admin/revenue-chart", protect, adminOnly, getRevenueChart);

module.exports = router;

