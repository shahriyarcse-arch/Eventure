import React, { useState, useEffect } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { authService } from "../services/authService.js";
import { Button } from "../components/common/Button.jsx";
import { AuthLayout } from "../components/layout/AuthLayout.jsx";
import { Clock, CheckCircle2 } from "lucide-react";

export const VerifyOtp = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { verifySignup } = useAuth();
  const toast = useToast();

  const email = location.state?.email || "";
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [timer, setTimer] = useState(600); // 10 minutes

  // Redirect if no email in state
  useEffect(() => {
    if (!email) {
      toast.error("No pending email verification found.");
      navigate("/register");
    }
  }, [email, navigate]);

  // Countdown timer
  useEffect(() => {
    let interval = null;
    if (timer > 0) {
      interval = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [timer]);

  const formatTimer = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    if (otp.length < 6) {
      toast.error("Please enter the complete 6-digit verification code.");
      return;
    }

    setLoading(true);
    try {
      const res = await verifySignup(email, otp);
      if (res?.success) {
        navigate("/");
      }
    } catch (error) {
      toast.error(error.message || "OTP verification failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setResendLoading(true);
    try {
      const res = await authService.resendOtp(email, "signup_verification");
      if (res?.success) {
        setTimer(600);
        toast.info(res.message || "New OTP dispatched to your email.");
      }
    } catch (error) {
      toast.error(error.message || "Failed to resend OTP.");
    } finally {
      setResendLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Check your inbox."
      subtitle={
        <>
          We sent a 6-digit code to <strong className="text-slate-900">{email}</strong>
        </>
      }
      sideTitle="One last step."
      sideText="Verifying your email keeps your tickets and account secure."
      image="https://images.unsplash.com/photo-1514525253161-7a46d19cd819?q=80&w=2000&auto=format&fit=crop"
      footer="Didn't get it? Check your spam folder or request a new code."
    >
      <form onSubmit={handleVerify} className="space-y-8">
        <input
          type="text"
          inputMode="numeric"
          maxLength={6}
          autoFocus
          value={otp}
          onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
          placeholder="000000"
          className="w-full rounded-3xl border-2 border-transparent bg-slate-100 py-8 text-center text-5xl font-black tracking-[0.5em] text-slate-900 placeholder:text-slate-300 focus:border-slate-900 focus:bg-white focus:outline-none"
        />

        <div className="flex items-center justify-between text-base">
          <span className="flex items-center gap-2 font-medium text-slate-500">
            <Clock className="h-5 w-5" />
            Expires in <strong className="text-slate-900">{formatTimer(timer)}</strong>
          </span>
          <button
            type="button"
            onClick={handleResend}
            disabled={resendLoading || timer > 540}
            className="font-bold text-slate-900 underline-offset-4 hover:underline disabled:opacity-40 disabled:no-underline"
          >
            {resendLoading ? "Sending..." : "Resend code"}
          </button>
        </div>

        <Button type="submit" loading={loading} size="lg" icon={CheckCircle2} className="w-full">
          Verify & continue
        </Button>
      </form>
    </AuthLayout>
  );
};

