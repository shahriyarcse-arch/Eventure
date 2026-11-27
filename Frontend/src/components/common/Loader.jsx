import React from "react";
import { Loader2 } from "lucide-react";

const SIZES = { sm: "w-5 h-5", md: "w-10 h-10", lg: "w-14 h-14" };

export const Spinner = ({ size = "md", className = "" }) => (
  <div className={`flex items-center justify-center p-6 ${className}`}>
    <Loader2 className={`${SIZES[size]} animate-spin text-slate-900`} />
  </div>
);

export const EventCardSkeleton = () => (
  <div className="animate-pulse overflow-hidden rounded-3xl border border-slate-100 bg-white">
    <div className="aspect-[4/3] w-full bg-slate-200" />
    <div className="space-y-4 p-8">
      <div className="h-5 w-1/3 rounded-full bg-slate-200" />
      <div className="h-8 w-3/4 rounded-full bg-slate-200" />
      <div className="h-5 w-full rounded-full bg-slate-200" />
      <div className="h-14 w-full rounded-2xl bg-slate-200" />
    </div>
  </div>
);
