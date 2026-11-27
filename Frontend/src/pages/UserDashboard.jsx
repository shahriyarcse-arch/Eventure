import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { bookingService } from "../services/bookingService.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { Badge } from "../components/common/Badge.jsx";
import { Button } from "../components/common/Button.jsx";
import { Modal } from "../components/common/Modal.jsx";
import { Spinner } from "../components/common/Loader.jsx";
import { EmptyState } from "../components/common/EmptyState.jsx";
import {
  Ticket,
  Calendar,
  MapPin,
  Clock,
  XCircle,
  AlertTriangle,
  ArrowRight,
} from "lucide-react";

export const UserDashboard = () => {
  const { user } = useAuth();
  const toast = useToast();

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("all");
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [cancelReason, setCancelReason] = useState("");
  const [cancelling, setCancelling] = useState(false);

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const params = {};
      if (statusFilter !== "all") params.status = statusFilter;
      const res = await bookingService.getMyBookings(params);
      if (res?.success) {
        setBookings(res.bookings || []);
      }
    } catch (error) {
      toast.error(error.message || "Failed to load your bookings.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, [statusFilter]);

  const handleOpenCancel = (booking) => {
    setSelectedBooking(booking);
    setCancelReason("");
    setCancelModalOpen(true);
  };

  const handleConfirmCancel = async () => {
    if (!selectedBooking) return;
    setCancelling(true);
    try {
      const res = await bookingService.cancelBooking(
        selectedBooking._id,
        cancelReason
      );
      if (res?.success) {
        toast.success("Booking cancelled and seats released.");
        setCancelModalOpen(false);
        fetchBookings();
      }
    } catch (error) {
      toast.error(error.message || "Failed to cancel booking.");
    } finally {
      setCancelling(false);
    }
  };

  const filterTabs = [
    { label: "All Bookings", value: "all" },
    { label: "Pending", value: "pending" },
    { label: "Confirmed", value: "confirmed" },
    { label: "Cancelled", value: "cancelled" },
  ];

  return (
    <div className="container-page py-16 md:py-20 space-y-12">
      {/* Top Welcome Header */}
      <div className="bg-gradient-to-r from-brand-900 to-slate-900 rounded-3xl p-10 md:p-14 text-white shadow-2xl flex flex-col md:flex-row md:items-center justify-between gap-8">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-4 py-1 rounded-full bg-white/10 text-brand-300 text-sm font-semibold backdrop-blur-md">
            <Ticket className="w-4 h-4" />
            <span>Attendee Dashboard</span>
          </div>
          <h1 className="text-5xl md:text-6xl font-black tracking-tight">
            Hello, {user?.name}!
          </h1>
          <p className="text-base text-slate-300">
            View your ticket reservations, review status approvals, and manage attendance.
          </p>
        </div>

        <Link to="/">
          <Button variant="secondary" size="md" icon={Calendar}>
            Browse More Events
          </Button>
        </Link>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
        {filterTabs.map((tab) => (
          <button
            key={tab.value}
            onClick={() => setStatusFilter(tab.value)}
            className={`px-5 py-3 rounded-2xl text-base font-semibold transition-all ${
              statusFilter === tab.value
                ? "bg-brand-600 text-white "
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Bookings List */}
      {loading ? (
        <div className="py-20 flex justify-center">
          <Spinner size="lg" />
        </div>
      ) : bookings.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {bookings.map((booking) => {
            const event = booking.event;
            const isCancelled = booking.bookingStatus === "cancelled";
            const isRejected = booking.bookingStatus === "rejected";
            const canCancel = !isCancelled && !isRejected;

            const eventDate = event?.date
              ? new Date(event.date).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })
              : "Date TBD";

            return (
              <div
                key={booking._id}
                className="bg-white rounded-3xl border border-slate-100 p-8  hover:shadow-md transition-shadow flex flex-col justify-between space-y-4"
              >
                {/* Header: Ref & Status */}
                <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-3">
                  <div>
                    <span className="text-sm font-bold text-slate-400 uppercase tracking-widest block">
                      Ref Code
                    </span>
                    <span className="text-base font-black font-mono text-brand-600">
                      {booking.bookingRef}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <Badge status={booking.bookingStatus}>
                      {booking.bookingStatus}
                    </Badge>
                    <Badge status={booking.paymentStatus}>
                      {booking.paymentStatus}
                    </Badge>
                  </div>
                </div>

                {/* Event Details */}
                <div className="flex gap-6">
                  <div className="w-20 h-20 rounded-3xl bg-slate-100 overflow-hidden flex-shrink-0">
                    <img
                      src={
                        event?.imageUrl ||
                        "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=400"
                      }
                      alt=""
                      onError={(e) => (e.target.style.visibility = "hidden")}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="space-y-1 min-w-0 flex-1">
                    <h3 className="text-lg font-bold text-slate-900 truncate">
                      {event?.title || "Event Details Unavailable"}
                    </h3>

                    <p className="text-sm text-slate-500 flex items-center gap-1">
                      <Calendar className="w-4 h-4 text-slate-400" />
                      {eventDate} at {event?.time}
                    </p>

                    <p className="text-sm text-slate-500 flex items-center gap-1 truncate">
                      <MapPin className="w-4 h-4 text-slate-400 flex-shrink-0" />
                      {event?.location?.venue}, {event?.location?.city}
                    </p>
                  </div>
                </div>

                {/* Ticket Details & Action */}
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-sm">
                  <div>
                    <span className="text-slate-400">Tickets:</span>{" "}
                    <strong className="text-slate-900 font-bold">
                      {booking.ticketCount}
                    </strong>{" "}
                    • <span className="text-slate-400">Total:</span>{" "}
                    <strong className="text-brand-600 font-black text-base">
                      ${booking.totalAmount}
                    </strong>
                  </div>

                  {canCancel && (
                    <button
                      onClick={() => handleOpenCancel(booking)}
                      className="text-sm font-bold text-rose-600 hover:text-rose-700 transition-colors"
                    >
                      Cancel Booking
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <EmptyState
          title="No bookings found"
          message="You haven't reserved any tickets yet. Explore upcoming events and book your spot now."
          actionLabel="Find Events"
          onAction={() => (window.location.href = "/")}
        />
      )}

      {/* Cancel Confirmation Modal */}
      <Modal
        isOpen={cancelModalOpen}
        onClose={() => setCancelModalOpen(false)}
        title="Cancel Ticket Reservation"
        maxWidth="max-w-3xl"
      >
        <div className="space-y-4">
          <div className="flex items-center gap-4 p-3.5 bg-rose-50 rounded-3xl text-rose-800 text-sm">
            <AlertTriangle className="w-6 h-6 flex-shrink-0 text-rose-600" />
            <span>
              Are you sure? Once cancelled, your seats will be released back to
              the public immediately.
            </span>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Reason for Cancellation (Optional)
            </label>
            <textarea
              rows={3}
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              placeholder="Tell us why you are cancelling..."
              className="w-full text-sm p-3 border border-slate-300 rounded-2xl focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCancelModalOpen(false)}
            >
              Keep Booking
            </Button>
            <Button
              variant="danger"
              size="sm"
              loading={cancelling}
              onClick={handleConfirmCancel}
            >
              Yes, Cancel Seats
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

