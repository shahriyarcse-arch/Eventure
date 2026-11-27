const Booking = require("../models/booking.js");
const Event = require("../models/event.js");
const User = require("../models/user.js");

// @desc    Get dashboard metrics & overview KPIs for Admin
// @route   GET /api/analytics/admin/overview
// @access  Admin Protected
const getAdminOverview = async (req, res) => {
  try {
    // Total Revenue from confirmed or paid bookings
    const revenueAggregation = await Booking.aggregate([
      {
        $match: {
          $or: [{ paymentStatus: "paid" }, { bookingStatus: "confirmed" }],
        },
      },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: "$totalAmount" },
          totalTicketsSold: { $sum: "$ticketCount" },
        },
      },
    ]);

    const totalRevenue =
      revenueAggregation.length > 0 ? revenueAggregation[0].totalRevenue : 0;
    const totalTicketsSold =
      revenueAggregation.length > 0 ? revenueAggregation[0].totalTicketsSold : 0;

    // Booking counts by status
    const bookingStatusCounts = await Booking.aggregate([
      {
        $group: {
          _id: "$bookingStatus",
          count: { $sum: 1 },
        },
      },
    ]);

    const bookingStatusMap = {
      pending: 0,
      confirmed: 0,
      cancelled: 0,
      rejected: 0,
    };
    bookingStatusCounts.forEach((item) => {
      if (item._id) bookingStatusMap[item._id] = item.count;
    });

    const totalBookings = await Booking.countDocuments();
    const totalActiveEvents = await Event.countDocuments({ status: "active" });
    const totalEvents = await Event.countDocuments();
    const totalUsers = await User.countDocuments({ role: "user" });

    // Seat occupancy rate
    const seatStats = await Event.aggregate([
      { $match: { status: "active" } },
      {
        $group: {
          _id: null,
          totalCapacity: { $sum: "$totalSeats" },
          totalAvailable: { $sum: "$availableSeats" },
        },
      },
    ]);

    let occupancyRate = 0;
    if (seatStats.length > 0 && seatStats[0].totalCapacity > 0) {
      const booked = seatStats[0].totalCapacity - seatStats[0].totalAvailable;
      occupancyRate = Math.round((booked / seatStats[0].totalCapacity) * 100);
    }

    res.status(200).json({
      success: true,
      data: {
        totalRevenue,
        totalTicketsSold,
        totalBookings,
        pendingApprovals: bookingStatusMap.pending,
        confirmedBookings: bookingStatusMap.confirmed,
        cancelledBookings: bookingStatusMap.cancelled,
        rejectedBookings: bookingStatusMap.rejected,
        totalActiveEvents,
        totalEvents,
        totalUsers,
        occupancyRate,
      },
    });
  } catch (error) {
    console.error("Analytics Overview Error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to compile overview analytics.",
      error: error.message,
    });
  }
};

// @desc    Get revenue and ticket sales aggregation by category & month
// @route   GET /api/analytics/admin/revenue-chart
// @access  Admin Protected
const getRevenueChart = async (req, res) => {
  try {
    // Category-wise distribution of bookings and revenue
    const categoryStats = await Booking.aggregate([
      {
        $match: {
          bookingStatus: { $in: ["confirmed", "pending"] },
        },
      },
      {
        $lookup: {
          from: "events",
          localField: "event",
          foreignField: "_id",
          as: "eventDetails",
        },
      },
      { $unwind: "$eventDetails" },
      {
        $group: {
          _id: "$eventDetails.category",
          totalRevenue: { $sum: "$totalAmount" },
          ticketCount: { $sum: "$ticketCount" },
          bookingCount: { $sum: 1 },
        },
      },
      {
        $project: {
          category: "$_id",
          totalRevenue: 1,
          ticketCount: 1,
          bookingCount: 1,
          _id: 0,
        },
      },
      { $sort: { totalRevenue: -1 } },
    ]);

    // Monthly revenue trend (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const monthlyTrend = await Booking.aggregate([
      {
        $match: {
          createdAt: { $gte: sixMonthsAgo },
          bookingStatus: { $in: ["confirmed", "pending"] },
        },
      },
      {
        $group: {
          _id: {
            year: { $year: "$createdAt" },
            month: { $month: "$createdAt" },
          },
          revenue: { $sum: "$totalAmount" },
          tickets: { $sum: "$ticketCount" },
        },
      },
      {
        $sort: { "_id.year": 1, "_id.month": 1 },
      },
    ]);

    res.status(200).json({
      success: true,
      data: {
        byCategory: categoryStats,
        monthlyTrend,
      },
    });
  } catch (error) {
    console.error("Revenue Chart Error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to compile chart analytics.",
      error: error.message,
    });
  }
};

module.exports = {
  getAdminOverview,
  getRevenueChart,
};

