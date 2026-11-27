import React, { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { AdminLayout } from "../components/layout/AdminLayout.jsx";
import { bookingService } from "../services/bookingService.js";
import { useToast } from "../context/ToastContext.jsx";
import { Badge } from "../components/common/Badge.jsx";
import { Button } from "../components/common/Button.jsx";
import { Modal } from "../components/common/Modal.jsx";
import { Spinner } from "../components/common/Loader.jsx";
import {
  Check,
  X,
  CreditCard,
  Search,
  RotateCcw,
  User,
  Ticket,
} from "lucide-react";

export const AdminBookings = () => {
  const [searchParams] = useSearchParams();
  const initialStatus = searchParams.get("status") || "all";

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState(initialStatus);
  const [paymentFilter, setPaymentFilter] = useState("all");
  const [searchRef, setSearchRef] = useState("");

  // Reject Modal state
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [rejectingBooking, setRejectingBooking] = useState(null);
  const [rejectRemarks, setRejectRemarks] = useState("");
  const [actionLoading, setActionLoading] = useState(false);

  const toast = useToast();

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const params = {};
      if (statusFilter !== "all") params.status = statusFilter;
      if (paymentFilter !== "all") params.paymentStatus = paymentFilter;
      if (searchRef.trim()) params.search = searchRef.trim();

      const res = await bookingService.getAllBookingsAdmin(params);
      if (res?.success) {
        setBookings(res.bookings || []);
      }
    } catch (error) {
      toast.error("Failed to load bookings.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, [statusFilter, paymentFilter, searchRef]);

  // Handle Confirm Approval
  const handleConfirmBooking = async (id) => {
    setActionLoading(true);
    try {
      const res = await bookingService.updateBookingStatus(
        id,
        "confirmed",
        "Approved by Administrator"
      );
      if (res?.success) {
        toast.success(res.message || "Booking confirmed successfully!");
        fetchBookings();
      }
    } catch (error) {
      toast.error(error.message || "Failed to confirm booking.");
    } finally {
      setActionLoading(false);
    }
  };

  // Open Reject Modal
  const handleOpenReject = (booking) => {
    setRejectingBooking(booking);
    setRejectRemarks("");
    setRejectModalOpen(true);
  };

  // Handle Reject Action
  const handleConfirmReject = async () => {
    if (!rejectingBooking) return;
    setActionLoading(true);
    try {
      const res = await bookingService.updateBookingStatus(
        rejectingBooking._id,
        "rejected",
        rejectRemarks || "Rejected by administrator"
      );
      if (res?.success) {
        toast.info("Booking marked as rejected and seats restored.");
        setRejectModalOpen(false);
        fetchBookings();
      }
    } catch (error) {
      toast.error(error.message || "Failed to reject booking.");
    } finally {
      setActionLoading(false);
    }
  };

  // Toggle Payment Status
  const handleTogglePayment = async (booking) => {
    const nextStatus = booking.paymentStatus === "paid" ? "unpaid" : "paid";
    try {
      const res = await bookingService.updatePaymentStatus(
        booking._id,
        nextStatus
      );
      if (res?.success) {
        toast.success(`Payment status updated to ${nextStatus}.`);
        fetchBookings();
      }
    } catch (error) {
      toast.error(error.message || "Failed to update payment status.");
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-8">
        {/* Header and Filter Controls */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
              Booking Approvals & Management
            </h2>
            <p className="text-sm text-slate-500">
              Review customer reservations, approve attendance, and manage payment states.
            </p>
          </div>
        </div>

        {/* Filter Toolbar */}
        <div className="bg-white p-6 rounded-3xl border border-slate-100  flex flex-wrap items-center gap-4">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 absolute inset-y-0 my-auto left-3 text-slate-400" />
            <input
              type="text"
              value={searchRef}
              onChange={(e) => setSearchRef(e.target.value)}
              placeholder="Search by Reference Code (e.g. EVT-)..."
              className="w-full pl-9 pr-3 py-3 text-sm border border-slate-200 rounded-2xl bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>

          <div className="flex items-center gap-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="text-sm py-3 px-4 border border-slate-200 rounded-2xl bg-white focus:outline-none focus:ring-2 focus:ring-brand-500"
            >
              <option value="all">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="confirmed">Confirmed</option>
              <option value="cancelled">Cancelled</option>
              <option value="rejected">Rejected</option>
            </select>

            <select
              value={paymentFilter}
              onChange={(e) => setPaymentFilter(e.target.value)}
              className="text-sm py-3 px-4 border border-slate-200 rounded-2xl bg-white focus:outline-none focus:ring-2 focus:ring-brand-500"
            >
              <option value="all">All Payments</option>
              <option value="paid">Paid</option>
              <option value="unpaid">Unpaid</option>
            </select>
          </div>
        </div>

        {/* Bookings Table */}
        {loading ? (
          <div className="py-20 flex justify-center">
            <Spinner size="lg" />
          </div>
        ) : bookings.length > 0 ? (
          <div className="bg-white rounded-3xl border border-slate-100  overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-base text-slate-700">
                <thead className="bg-slate-50/75 border-b border-slate-100 text-sm font-semibold text-slate-500 uppercase tracking-wider">
                  <tr>
                    <th className="py-3 px-5">Booking Ref</th>
                    <th className="py-3 px-5">Attendee</th>
                    <th className="py-3 px-5">Event</th>
                    <th className="py-3 px-5">Tickets & Total</th>
                    <th className="py-3 px-5">Booking Status</th>
                    <th className="py-3 px-5">Payment</th>
                    <th className="py-3 px-5 text-right">Approval Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {bookings.map((b) => (
                    <tr key={b._id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="py-3.5 px-5 font-mono font-bold text-sm text-brand-600 whitespace-nowrap">
                        {b.bookingRef}
                      </td>

                      <td className="py-3.5 px-5 text-sm whitespace-nowrap">
                        <p className="font-bold text-slate-900">{b.user?.name}</p>
                        <p className="text-slate-400">{b.user?.email}</p>
                      </td>

                      <td className="py-3.5 px-5 text-sm">
                        <p className="font-semibold text-slate-900 truncate max-w-xs">
                          {b.event?.title || "Event deleted"}
                        </p>
                        <p className="text-slate-400">
                          {b.event?.date
                            ? new Date(b.event.date).toLocaleDateString()
                            : ""}
                        </p>
                      </td>

                      <td className="py-3.5 px-5 text-sm whitespace-nowrap">
                        <strong className="text-slate-900">{b.ticketCount}</strong>{" "}
                        tickets •{" "}
                        <span className="font-bold text-brand-600">
                          ${b.totalAmount}
                        </span>
                      </td>

                      <td className="py-3.5 px-5 whitespace-nowrap">
                        <Badge status={b.bookingStatus}>{b.bookingStatus}</Badge>
                      </td>

                      <td className="py-3.5 px-5 whitespace-nowrap">
                        <button
                          onClick={() => handleTogglePayment(b)}
                          className="group inline-flex items-center gap-1.5 cursor-pointer"
                          title="Click to toggle payment status"
                        >
                          <Badge status={b.paymentStatus}>{b.paymentStatus}</Badge>
                          <CreditCard className="w-4 h-4 text-slate-300 group-hover:text-brand-600 transition-colors" />
                        </button>
                      </td>

                      <td className="py-3.5 px-5 text-right whitespace-nowrap">
                        {b.bookingStatus === "pending" ? (
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => handleConfirmBooking(b._id)}
                              disabled={actionLoading}
                              className="px-2.5 py-1 rounded-xl bg-emerald-50 text-emerald-700 hover:bg-emerald-100 font-bold text-sm flex items-center gap-1 transition-colors"
                            >
                              <Check className="w-4 h-4" />
                              Approve
                            </button>
                            <button
                              onClick={() => handleOpenReject(b)}
                              disabled={actionLoading}
                              className="px-2.5 py-1 rounded-xl bg-rose-50 text-rose-700 hover:bg-rose-100 font-bold text-sm flex items-center gap-1 transition-colors"
                            >
                              <X className="w-4 h-4" />
                              Reject
                            </button>
                          </div>
                        ) : (
                          <span className="text-sm text-slate-400 capitalize">
                            {b.bookingStatus}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-3xl border border-slate-100 p-12 text-center text-slate-500">
            No booking requests match the current filters.
          </div>
        )}
      </div>

      {/* Reject Remarks Modal */}
      <Modal
        isOpen={rejectModalOpen}
        onClose={() => setRejectModalOpen(false)}
        title="Reject Booking Request"
        maxWidth="max-w-3xl"
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-500">
            Rejecting this booking will restore the reserved seats to the event and send an explanation email to the attendee.
          </p>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">
              Reason for Rejection
            </label>
            <textarea
              rows={3}
              value={rejectRemarks}
              onChange={(e) => setRejectRemarks(e.target.value)}
              placeholder="e.g. Venue capacity constraint, duplicate booking..."
              className="w-full text-sm p-3 border border-slate-300 rounded-2xl focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setRejectModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              size="sm"
              loading={actionLoading}
              onClick={handleConfirmReject}
            >
              Confirm Rejection
            </Button>
          </div>
        </div>
      </Modal>
    </AdminLayout>
  );
};

