const crypto = require("crypto");
const Booking = require("../models/booking.js");
const Event = require("../models/event.js");
const OTP = require("../models/otp.js");
const {
  generateNumericOtp,
  hashOtp,
  verifyOtpHash,
} = require("../utils/generateOtp.js");
const { sendEmail } = require("../config/mailer.js");
const {
  getOtpEmailTemplate,
  getBookingStatusEmailTemplate,
} = require("../utils/emailTemplates.js");

// Generate unique booking reference e.g. "EVT-8F92A1"
const generateBookingRef = () => {
  return "EVT-" + crypto.randomBytes(3).toString("hex").toUpperCase();
};

// @desc    Step 1: Initiate booking & dispatch booking verification OTP
// @route   POST /api/bookings/initiate
// @access  User Protected
const initiateBooking = async (req, res) => {
  try {
    const { eventId, ticketCount } = req.body;
    const count = parseInt(ticketCount, 10);

    if (!eventId || !count || count <= 0) {
      return res.status(400).json({
        success: false,
        message: "Valid eventId and positive ticketCount are required.",
      });
    }

    if (count > 10) {
      return res.status(400).json({
        success: false,
        message: "Maximum 10 tickets allowed per booking reservation.",
      });
    }

    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Event not found.",
      });
    }

    if (event.status !== "active") {
      return res.status(400).json({
        success: false,
        message: `This event is currently ${event.status}. Bookings are closed.`,
      });
    }

    // Check seat availability
    if (event.availableSeats < count) {
      return res.status(400).json({
        success: false,
        message: `Insufficient seats available. Only ${event.availableSeats} seat(s) remaining.`,
      });
    }

    const bookingRef = generateBookingRef();
    const totalAmount = count * event.price;
    const rawOtp = generateNumericOtp();
    const hashedOtp = await hashOtp(rawOtp);

    // Clean up any stale booking OTPs for this user & event
    await OTP.deleteMany({
      email: req.user.email,
      purpose: "booking_confirmation",
    });

    // Store reservation intent in OTP metadata
    await OTP.create({
      email: req.user.email,
      otpHash: hashedOtp,
      purpose: "booking_confirmation",
      relatedId: event._id,
      metadata: {
        eventId: event._id.toString(),
        eventTitle: event.title,
        ticketCount: count,
        totalAmount,
        bookingRef,
      },
      expiresAt: new Date(Date.now() + 10 * 60 * 1000), // 10 minutes
    });

    // Send confirmation OTP email
    const emailHtml = getOtpEmailTemplate(
      rawOtp,
      `Confirm Your Booking for ${event.title}`,
      `You are booking ${count} ticket(s) for a total of $${totalAmount}. Please enter the code below to confirm your reservation.`
    );

    await sendEmail({
      to: req.user.email,
      subject: `Eventure — Booking Confirmation Code (${bookingRef})`,
      text: `Your Eventure booking code for ${event.title} is: ${rawOtp}. Valid for 10 minutes.`,
      html: emailHtml,
    });

    res.status(200).json({
      success: true,
      message: "Booking initiated. A 6-digit confirmation code was sent to your email.",
      bookingRef,
      ticketCount: count,
      totalAmount,
    });
  } catch (error) {
    console.error("Initiate Booking Error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to initiate booking.",
      error: error.message,
    });
  }
};

// @desc    Step 2: Verify booking OTP, reserve seats & create booking
// @route   POST /api/bookings/verify-booking
// @access  User Protected
const verifyBookingOtp = async (req, res) => {
  try {
    const { otp, bookingRef } = req.body;

    if (!otp) {
      return res.status(400).json({
        success: false,
        message: "OTP code is required.",
      });
    }

    const otpRecord = await OTP.findOne({
      email: req.user.email,
      purpose: "booking_confirmation",
    }).sort({ createdAt: -1 });

    if (!otpRecord) {
      return res.status(400).json({
        success: false,
        message: "Booking session expired or not found. Please initiate booking again.",
      });
    }

    if (new Date() > new Date(otpRecord.expiresAt)) {
      await OTP.findByIdAndDelete(otpRecord._id);
      return res.status(400).json({
        success: false,
        message: "Booking verification code expired.",
      });
    }

    // Verify OTP hash
    const isValid = await verifyOtpHash(otp.toString().trim(), otpRecord.otpHash);
    if (!isValid) {
      return res.status(400).json({
        success: false,
        message: "Invalid OTP code. Please check your email and try again.",
      });
    }

    const { eventId, ticketCount, totalAmount, bookingRef: storedRef } =
      otpRecord.metadata;
    const finalBookingRef = bookingRef || storedRef;

    // Atomic seat decrement to prevent race condition overbooking
    const updatedEvent = await Event.findOneAndUpdate(
      {
        _id: eventId,
        availableSeats: { $gte: ticketCount },
        status: "active",
      },
      {
        $inc: { availableSeats: -ticketCount },
      },
      { returnDocument: "after" }
    );

    if (!updatedEvent) {
      return res.status(400).json({
        success: false,
        message: "Seats are no longer available for this event.",
      });
    }

    // Create persistent booking
    const booking = await Booking.create({
      bookingRef: finalBookingRef,
      user: req.user._id,
      event: eventId,
      ticketCount,
      totalAmount,
      bookingStatus: "pending", // Pending admin review / payment confirmation
      paymentStatus: "unpaid",
      isOtpVerified: true,
    });

    // Clean up OTP record
    await OTP.findByIdAndDelete(otpRecord._id);

    const populatedBooking = await Booking.findById(booking._id).populate(
      "event",
      "title date time location imageUrl price"
    );

    res.status(201).json({
      success: true,
      message: "Booking confirmed! Awaiting organizer review.",
      booking: populatedBooking,
    });
  } catch (error) {
    console.error("Verify Booking Error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to verify and confirm booking.",
      error: error.message,
    });
  }
};

// @desc    Get bookings of the logged-in user
// @route   GET /api/bookings/my-bookings
// @access  User Protected
const getMyBookings = async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const query = { user: req.user._id };

    if (status && status !== "all") {
      query.bookingStatus = status;
    }

    const pageNum = Math.max(1, parseInt(page, 10));
    const limitNum = Math.max(1, parseInt(limit, 10));
    const skip = (pageNum - 1) * limitNum;

    const totalBookings = await Booking.countDocuments(query);
    const bookings = await Booking.find(query)
      .populate("event", "title date time location price imageUrl status")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum);

    res.status(200).json({
      success: true,
      totalBookings,
      currentPage: pageNum,
      totalPages: Math.ceil(totalBookings / limitNum),
      bookings,
    });
  } catch (error) {
    console.error("Get My Bookings Error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to retrieve your bookings.",
      error: error.message,
    });
  }
};

// @desc    Cancel user's own booking & release seats
// @route   PATCH /api/bookings/:id/cancel
// @access  User Protected
const cancelBooking = async (req, res) => {
  try {
    const { reason } = req.body;
    const booking = await Booking.findById(req.params.id).populate("event");

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found.",
      });
    }

    // Ownership or admin check
    const isOwner = booking.user.toString() === req.user._id.toString();
    const isAdmin = req.user.role === "admin";

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to cancel this booking.",
      });
    }

    if (booking.bookingStatus === "cancelled") {
      return res.status(400).json({
        success: false,
        message: "Booking is already cancelled.",
      });
    }

    if (booking.bookingStatus === "rejected") {
      return res.status(400).json({
        success: false,
        message: "Cannot cancel a rejected booking.",
      });
    }

    // Check if event date is in the past
    if (booking.event && new Date(booking.event.date) < new Date()) {
      return res.status(400).json({
        success: false,
        message: "Cannot cancel bookings for past events.",
      });
    }

    booking.bookingStatus = "cancelled";
    booking.adminRemarks = reason ? `User cancellation: ${reason}` : "Cancelled by user";
    await booking.save();

    // Release seats back to event
    if (booking.event) {
      await Event.findByIdAndUpdate(booking.event._id, {
        $inc: { availableSeats: booking.ticketCount },
      });
    }

    res.status(200).json({
      success: true,
      message: "Booking cancelled successfully. Seats have been released.",
      booking,
    });
  } catch (error) {
    console.error("Cancel Booking Error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to cancel booking.",
      error: error.message,
    });
  }
};

// @desc    Get all bookings across system with filters & search
// @route   GET /api/bookings/admin/all
// @access  Admin Protected
const getAllBookingsAdmin = async (req, res) => {
  try {
    const { status, paymentStatus, eventId, search, page = 1, limit = 15 } = req.query;
    const query = {};

    if (status && status !== "all") query.bookingStatus = status;
    if (paymentStatus && paymentStatus !== "all") query.paymentStatus = paymentStatus;
    if (eventId) query.event = eventId;
    if (search) {
      query.bookingRef = { $regex: search, $options: "i" };
    }

    const pageNum = Math.max(1, parseInt(page, 10));
    const limitNum = Math.max(1, parseInt(limit, 10));
    const skip = (pageNum - 1) * limitNum;

    const totalBookings = await Booking.countDocuments(query);
    const bookings = await Booking.find(query)
      .populate("user", "name email phone avatarUrl")
      .populate("event", "title date time location price imageUrl")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum);

    res.status(200).json({
      success: true,
      totalBookings,
      currentPage: pageNum,
      totalPages: Math.ceil(totalBookings / limitNum),
      bookings,
    });
  } catch (error) {
    console.error("Admin Get All Bookings Error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to retrieve bookings.",
      error: error.message,
    });
  }
};

// @desc    Admin: Update booking status (confirmed / rejected)
// @route   PATCH /api/bookings/admin/:id/status
// @access  Admin Protected
const updateBookingStatusAdmin = async (req, res) => {
  try {
    const { status, remarks } = req.body;

    if (!["confirmed", "rejected", "cancelled"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be 'confirmed', 'rejected', or 'cancelled'.",
      });
    }

    const booking = await Booking.findById(req.params.id)
      .populate("user", "name email")
      .populate("event", "title date time");

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found.",
      });
    }

    const previousStatus = booking.bookingStatus;
    const ACTIVE = ["pending", "confirmed"];
    const wasActive = ACTIVE.includes(previousStatus);
    const willBeActive = ACTIVE.includes(status);

    // Active -> rejected/cancelled: release the seats back to the event
    if (wasActive && !willBeActive && booking.event) {
      await Event.findByIdAndUpdate(booking.event._id, {
        $inc: { availableSeats: booking.ticketCount },
      });
    }

    // Rejected/cancelled -> confirmed: take the seats again (only if still available)
    if (!wasActive && willBeActive && booking.event) {
      const reserved = await Event.findOneAndUpdate(
        { _id: booking.event._id, availableSeats: { $gte: booking.ticketCount } },
        { $inc: { availableSeats: -booking.ticketCount } }
      );
      if (!reserved) {
        return res.status(400).json({
          success: false,
          message: "Not enough seats left to re-confirm this booking.",
        });
      }
    }

    booking.bookingStatus = status;
    if (remarks) booking.adminRemarks = remarks.trim();

    await booking.save();

    // Dispatch notification email to attendee
    if (booking.user && booking.user.email) {
      const emailHtml = getBookingStatusEmailTemplate({
        userName: booking.user.name,
        bookingRef: booking.bookingRef,
        eventTitle: booking.event ? booking.event.title : "Event",
        eventDate: booking.event
          ? new Date(booking.event.date).toLocaleDateString()
          : "TBD",
        ticketCount: booking.ticketCount,
        totalAmount: booking.totalAmount,
        status,
        remarks: remarks || "",
      });

      await sendEmail({
        to: booking.user.email,
        subject: `Eventure — Booking Status Updated (${status.toUpperCase()})`,
        text: `Your booking for ${booking.event?.title} is now ${status}. Ref: ${booking.bookingRef}`,
        html: emailHtml,
      });
    }

    res.status(200).json({
      success: true,
      message: `Booking has been ${status}. Notification sent to user.`,
      booking,
    });
  } catch (error) {
    console.error("Admin Update Booking Status Error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update booking status.",
      error: error.message,
    });
  }
};

// @desc    Admin: Update payment status (paid, unpaid, refunded)
// @route   PATCH /api/bookings/admin/:id/payment
// @access  Admin Protected
const updatePaymentStatusAdmin = async (req, res) => {
  try {
    const { paymentStatus } = req.body;

    if (!["unpaid", "paid", "refunded"].includes(paymentStatus)) {
      return res.status(400).json({
        success: false,
        message: "Payment status must be 'unpaid', 'paid', or 'refunded'.",
      });
    }

    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found.",
      });
    }

    booking.paymentStatus = paymentStatus;
    await booking.save();

    res.status(200).json({
      success: true,
      message: `Payment status marked as ${paymentStatus}.`,
      booking,
    });
  } catch (error) {
    console.error("Admin Update Payment Error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update payment status.",
      error: error.message,
    });
  }
};

module.exports = {
  initiateBooking,
  verifyBookingOtp,
  getMyBookings,
  cancelBooking,
  getAllBookingsAdmin,
  updateBookingStatusAdmin,
  updatePaymentStatusAdmin,
};

