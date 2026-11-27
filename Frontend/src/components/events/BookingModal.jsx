import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Modal } from "../common/Modal.jsx";
import { Button } from "../common/Button.jsx";
import { bookingService } from "../../services/bookingService.js";
import { authService } from "../../services/authService.js";
import { useAuth } from "../../context/AuthContext.jsx";
import { useToast } from "../../context/ToastContext.jsx";
import {
  Ticket,
  ShieldCheck,
  Mail,
  ArrowRight,
  Clock,
  RotateCw,
  CheckCircle,
} from "lucide-react";

export const BookingModal = ({ isOpen, onClose, event, onBookingSuccess }) => {
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [step, setStep] = useState(1); // 1: Select Tickets, 2: OTP Verification
  const [ticketCount, setTicketCount] = useState(1);
  const [otp, setOtp] = useState("");
  const [bookingRef, setBookingRef] = useState("");
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [timer, setTimer] = useState(600); // 10 minutes in seconds

  const maxSelectable = Math.min(10, event?.availableSeats || 0);
  const totalAmount = ticketCount * (event?.price || 0);

  // Timer countdown in step 2
  useEffect(() => {
    let interval = null;
    if (step === 2 && timer > 0) {
      interval = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [step, timer]);

  // Reset state on modal open
  useEffect(() => {
    if (isOpen) {
      setStep(1);
      setTicketCount(1);
      setOtp("");
      setBookingRef("");
      setTimer(600);
    }
  }, [isOpen]);

  const formatTimer = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
  };

  // Step 1: Request Booking OTP
  const handleInitiateBooking = async () => {
    setLoading(true);
    try {
      const res = await bookingService.initiateBooking(event._id, ticketCount);
      if (res?.success) {
        setBookingRef(res.bookingRef);
        setStep(2);
        toast.info(res.message || "Confirmation OTP sent to your email.");
      }
    } catch (error) {
      toast.error(error.message || "Failed to initiate booking.");
    } finally {
      setLoading(false);
    }
  };

  // Step 2: Verify OTP & Confirm
  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (otp.length < 6) {
      toast.error("Please enter a valid 6-digit OTP.");
      return;
    }

    setLoading(true);
    try {
      const res = await bookingService.verifyBookingOtp(otp, bookingRef);
      if (res?.success) {
        toast.success(res.message || "Booking successfully confirmed!");
        onClose();
        if (onBookingSuccess) onBookingSuccess(res.booking);
        navigate(`/payment-success?ref=${res.booking?.bookingRef || bookingRef}`);
      }
    } catch (error) {
      toast.error(error.message || "OTP verification failed.");
    } finally {
      setLoading(false);
    }
  };

  // Resend OTP
  const handleResendOtp = async () => {
    setResendLoading(true);
    try {
      const res = await authService.resendOtp(
        user.email,
        "booking_confirmation"
      );
      if (res?.success) {
        setTimer(600);
        toast.info(res.message || "New booking OTP dispatched.");
      }
    } catch (error) {
      toast.error(error.message || "Failed to resend OTP.");
    } finally {
      setResendLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={step === 1 ? "Book Event Tickets" : "2-Factor Security Verification"}
      maxWidth="max-w-xl"
    >
      {step === 1 ? (
        /* STEP 1: SELECT TICKETS */
        <div className="space-y-5">
          <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-slate-500 uppercase tracking-wider">
                Event
              </p>
              <h4 className="text-base font-bold text-slate-900 line-clamp-1">
                {event?.title}
              </h4>
            </div>
            <div className="text-right">
              <p className="text-sm text-slate-500">Price per ticket</p>
              <p className="text-base font-bold text-brand-600">
                {event?.price === 0 ? "FREE" : `$${event?.price}`}
              </p>
            </div>
          </div>

          {/* Ticket Counter */}
          <div className="space-y-2">
            <label className="block text-base font-medium text-slate-700">
              Select Number of Tickets
            </label>
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => setTicketCount((prev) => Math.max(1, prev - 1))}
                disabled={ticketCount <= 1}
                className="w-10 h-10 rounded-2xl border border-slate-300 flex items-center justify-center font-bold text-slate-700 hover:bg-slate-100 disabled:opacity-40 transition-colors"
              >
                -
              </button>
              <div className="flex-1 text-center font-bold text-xl text-slate-900 py-3 border border-slate-200 rounded-2xl bg-slate-50/50">
                {ticketCount}
              </div>
              <button
                type="button"
                onClick={() =>
                  setTicketCount((prev) => Math.min(maxSelectable, prev + 1))
                }
                disabled={ticketCount >= maxSelectable}
                className="w-10 h-10 rounded-2xl border border-slate-300 flex items-center justify-center font-bold text-slate-700 hover:bg-slate-100 disabled:opacity-40 transition-colors"
              >
                +
              </button>
            </div>
            <p className="text-sm text-slate-500 text-right">
              Max {maxSelectable} ticket(s) allowed per booking
            </p>
          </div>

          {/* Total Breakdown */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
            <span className="text-base font-medium text-slate-600">
              Total Amount
            </span>
            <span className="text-3xl font-black text-brand-600">
              ${totalAmount}
            </span>
          </div>

          {/* Action button */}
          <Button
            onClick={handleInitiateBooking}
            loading={loading}
            className="w-full"
            size="lg"
            icon={ShieldCheck}
          >
            Continue with 2FA Verification
          </Button>
        </div>
      ) : (
        /* STEP 2: 2FA EMAIL OTP VERIFICATION */
        <form onSubmit={handleVerifyOtp} className="space-y-5">
          <div className="text-center space-y-1.5">
            <div className="w-12 h-12 rounded-full bg-brand-50 text-brand-600 mx-auto flex items-center justify-center mb-3">
              <Mail className="w-6 h-6" />
            </div>
            <h4 className="text-lg font-bold text-slate-900">
              Enter Verification Code
            </h4>
            <p className="text-sm text-slate-500 max-w-xs mx-auto">
              We sent a 6-digit confirmation code to{" "}
              <strong className="text-slate-800">{user?.email}</strong>.
            </p>
          </div>

          {/* OTP Input */}
          <div className="space-y-2">
            <input
              type="text"
              maxLength={6}
              autoFocus
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
              placeholder="••••••"
              className="w-full text-center tracking-[12px] text-3xl font-black py-3 border border-slate-300 rounded-2xl focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
            <div className="flex items-center justify-between text-sm text-slate-500 pt-1">
              <span className="flex items-center gap-1 font-medium">
                <Clock className="w-4 h-4" />
                Code expires in: {formatTimer(timer)}
              </span>
              <button
                type="button"
                onClick={handleResendOtp}
                disabled={resendLoading || timer > 540}
                className="text-brand-600 hover:text-brand-700 font-semibold disabled:opacity-50"
              >
                {resendLoading ? "Sending..." : "Resend Code"}
              </button>
            </div>
          </div>

          {/* Confirm Button */}
          <Button
            type="submit"
            loading={loading}
            className="w-full"
            size="lg"
            icon={CheckCircle}
          >
            Confirm & Reserve Seats
          </Button>
        </form>
      )}
    </Modal>
  );
};

