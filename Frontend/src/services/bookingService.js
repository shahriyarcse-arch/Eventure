import apiClient from "./apiClient.js";

export const bookingService = {
  // Step 1: Initiate booking & dispatch booking verification OTP
  initiateBooking: (eventId, ticketCount) => {
    return apiClient.post("/bookings/initiate", { eventId, ticketCount });
  },

  // Step 2: Verify booking OTP and confirm booking
  verifyBookingOtp: (otp, bookingRef) => {
    return apiClient.post("/bookings/verify-booking", { otp, bookingRef });
  },

  // Get logged-in user's bookings
  getMyBookings: (params = {}) => {
    return apiClient.get("/bookings/my-bookings", { params });
  },

  // Cancel booking
  cancelBooking: (id, reason) => {
    return apiClient.patch(`/bookings/${id}/cancel`, { reason });
  },

  // Admin: Get all bookings across the platform
  getAllBookingsAdmin: (params = {}) => {
    return apiClient.get("/bookings/admin/all", { params });
  },

  // Admin: Update booking status (confirmed / rejected)
  updateBookingStatus: (id, status, remarks = "") => {
    return apiClient.patch(`/bookings/admin/${id}/status`, { status, remarks });
  },

  // Admin: Update payment status (paid, unpaid, refunded)
  updatePaymentStatus: (id, paymentStatus) => {
    return apiClient.patch(`/bookings/admin/${id}/payment`, { paymentStatus });
  },
};

