import React from "react";
import { useSearchParams } from "react-router-dom";
import { CheckCircle2, Ticket, Home } from "lucide-react";
import { StatusScreen } from "../components/common/StatusScreen.jsx";

export const PaymentSuccess = () => {
  const [searchParams] = useSearchParams();
  const bookingRef = searchParams.get("ref") || "EVT-CONFIRMED";

  return (
    <StatusScreen
      icon={CheckCircle2}
      tone="success"
      eyebrow="Payment completed"
      title="You're going!"
      message="Your seats are reserved and payment is verified. A confirmation email is on its way."
      actions={[
        { to: "/dashboard", label: "View my tickets", icon: Ticket, primary: true },
        { to: "/", label: "Explore more events", icon: Home },
      ]}
    >
      <div className="rounded-3xl border-2 border-dashed border-slate-200 bg-slate-50 p-10">
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-slate-400">Booking reference</p>
        <p className="mt-3 font-mono text-4xl font-black text-slate-900">{bookingRef}</p>
      </div>
    </StatusScreen>
  );
};

export default PaymentSuccess;
