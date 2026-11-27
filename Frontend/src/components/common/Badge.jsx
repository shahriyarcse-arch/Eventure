import React from "react";
import clsx from "clsx";

const STATUS_STYLES = {
  confirmed: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  paid: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  pending: "bg-amber-50 text-amber-700 ring-amber-200",
  unpaid: "bg-amber-50 text-amber-700 ring-amber-200",
  cancelled: "bg-slate-100 text-slate-600 ring-slate-200",
  rejected: "bg-rose-50 text-rose-700 ring-rose-200",
  active: "bg-blue-50 text-blue-700 ring-blue-200",
  draft: "bg-slate-100 text-slate-600 ring-slate-200",
  default: "bg-slate-100 text-slate-700 ring-slate-200",
};

export const Badge = ({ children, status = "default", className = "" }) => (
  <span
    className={clsx(
      "inline-flex items-center rounded-full px-3 py-1 text-sm font-semibold capitalize ring-1 ring-inset",
      STATUS_STYLES[status.toLowerCase()] || STATUS_STYLES.default,
      className
    )}
  >
    {children}
  </span>
);
