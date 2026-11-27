import React from "react";
import { CalendarX } from "lucide-react";
import { Button } from "./Button.jsx";

export const EmptyState = ({
  icon: Icon = CalendarX,
  title = "No items found",
  message = "There are no records matching your criteria.",
  actionLabel,
  onAction,
}) => (
  <div className="flex flex-col items-center justify-center rounded-3xl border-2 border-dashed border-slate-200 px-6 py-24 text-center">
    <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-3xl bg-slate-900 text-white shadow-xl">
      <Icon className="h-10 w-10" />
    </div>
    <h3 className="mb-3 text-3xl font-black text-slate-900">{title}</h3>
    <p className="mb-8 max-w-lg text-lg leading-relaxed text-slate-500">{message}</p>
    {actionLabel && onAction && (
      <Button onClick={onAction} size="lg">
        {actionLabel}
      </Button>
    )}
  </div>
);
