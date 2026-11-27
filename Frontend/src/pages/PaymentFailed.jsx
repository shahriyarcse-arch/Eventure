import React from "react";
import { useSearchParams } from "react-router-dom";
import { AlertCircle, RotateCcw, Home } from "lucide-react";
import { StatusScreen } from "../components/common/StatusScreen.jsx";

export const PaymentFailed = () => {
  const [searchParams] = useSearchParams();
  const reason = searchParams.get("reason") || "Transaction was declined or cancelled by the provider.";

  return (
    <StatusScreen
      icon={AlertCircle}
      tone="error"
      eyebrow="Payment unsuccessful"
      title="Payment didn't go through."
      message="Don't worry — no money was charged. You can try again from your dashboard."
      actions={[
        { to: "/dashboard", label: "Retry from dashboard", icon: RotateCcw, primary: true },
        { to: "/", label: "Back to events", icon: Home },
      ]}
    >
      <div className="rounded-3xl bg-rose-50 p-8 text-left">
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-rose-400">Reason</p>
        <p className="mt-2 text-lg font-medium text-rose-900">{reason}</p>
      </div>
    </StatusScreen>
  );
};

export default PaymentFailed;
