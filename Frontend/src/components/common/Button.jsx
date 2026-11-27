import React from "react";
import { Loader2 } from "lucide-react";
import clsx from "clsx";

const VARIANTS = {
  primary:
    "bg-slate-900 text-white hover:bg-black shadow-lg shadow-slate-900/10 focus-visible:ring-slate-900",
  brand:
    "bg-brand-600 text-white hover:bg-brand-700 shadow-lg shadow-brand-600/25 focus-visible:ring-brand-500",
  secondary:
    "bg-slate-100 text-slate-900 hover:bg-slate-200 focus-visible:ring-slate-400",
  outline:
    "border-2 border-slate-200 bg-white text-slate-900 hover:border-slate-900 focus-visible:ring-slate-900",
  danger:
    "bg-rose-600 text-white hover:bg-rose-700 shadow-lg shadow-rose-600/20 focus-visible:ring-rose-500",
  ghost: "text-slate-600 hover:text-slate-900 hover:bg-slate-100 focus-visible:ring-slate-300",
  white: "bg-white text-slate-900 hover:bg-slate-100 shadow-xl focus-visible:ring-white",
};

const SIZES = {
  sm: "text-sm px-4 py-2.5 gap-2 rounded-xl",
  md: "text-base px-6 py-3 gap-2 rounded-xl",
  lg: "text-lg px-8 py-4 gap-3 rounded-2xl",
};

export const Button = ({
  children,
  type = "button",
  variant = "primary",
  size = "md",
  className = "",
  loading = false,
  disabled = false,
  icon: Icon,
  ...props
}) => (
  <button
    type={type}
    disabled={disabled || loading}
    className={clsx(
      "inline-flex items-center justify-center font-bold transition-all duration-200 select-none",
      "focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 active:scale-[0.98]",
      "disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100",
      VARIANTS[variant],
      SIZES[size],
      className
    )}
    {...props}
  >
    {loading ? (
      <Loader2 className="w-5 h-5 animate-spin" />
    ) : Icon ? (
      <Icon className="w-5 h-5" />
    ) : null}
    {children}
  </button>
);
