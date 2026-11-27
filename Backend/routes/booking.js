const express = require("express");
const {
  initiateBooking,
  verifyBookingOtp,
  getMyBookings,
  cancelBooking,
  getAllBookingsAdmin,
  updateBookingStatusAdmin,
  updatePaymentStatusAdmin,
} = require("../controllers/bookingController.js");
const { protect } = require("../middleware/authMiddleware.js");
const { adminOnly } = require("../middleware/adminMiddleware.js");

const { validateId } = require("../middleware/validateId.js");

const router = express.Router();
router.param("id", validateId);

// User endpoints
router.post("/initiate", protect, initiateBooking);
router.post("/verify-booking", protect, verifyBookingOtp);
router.get("/my-bookings", protect, getMyBookings);
router.patch("/:id/cancel", protect, cancelBooking);

// Admin endpoints
router.get("/admin/all", protect, adminOnly, getAllBookingsAdmin);
router.patch("/admin/:id/status", protect, adminOnly, updateBookingStatusAdmin);
router.patch("/admin/:id/payment", protect, adminOnly, updatePaymentStatusAdmin);

module.exports = router;

