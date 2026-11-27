import React from "react";
import { Link } from "react-router-dom";
import { Calendar, MapPin, ArrowUpRight } from "lucide-react";

const FALLBACK_IMG =
  "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1200&auto=format&fit=crop&q=70";

export const EventCard = ({ event }) => {
  const total = event.totalSeats || 100;
  const available = Math.max(0, event.availableSeats || 0);
  const percentLeft = Math.min(100, Math.round((available / total) * 100));
  const isSoldOut = available <= 0;
  const isLow = !isSoldOut && available <= 10;

  const date = new Date(event.date).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });

  return (
    <Link
      to={`/events/${event._id}`}
      className="group flex h-full flex-col overflow-hidden rounded-3xl border border-slate-100 bg-white transition-all duration-300 hover:-translate-y-1.5 hover:shadow-2xl hover:shadow-slate-900/10"
    >
      {/* Image */}
      <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">
        <img
          src={event.imageUrl}
          alt={event.title}
          loading="lazy"
          onError={(e) => (e.target.src = FALLBACK_IMG)}
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />

        <span className="glass-pill absolute left-5 top-5">{event.category}</span>
        <span className="absolute right-5 top-5 rounded-full bg-white px-4 py-2 text-base font-black text-slate-900 shadow-lg">
          {event.price === 0 ? "Free" : `$${event.price}`}
        </span>
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col gap-5 p-8">
        <div className="flex items-center gap-2 text-base font-semibold text-brand-600">
          <Calendar className="h-5 w-5" />
          {date}
          {event.time && <span className="text-slate-400">· {event.time}</span>}
        </div>

        <h3 className="line-clamp-2 text-2xl font-black leading-tight text-slate-900">
          {event.title}
        </h3>

        <div className="flex items-center gap-2 text-base text-slate-500">
          <MapPin className="h-5 w-5 flex-shrink-0" />
          <span className="truncate">
            {event.location?.venue ? `${event.location.venue}, ` : ""}
            {event.location?.city || "Online"}
          </span>
        </div>

        {/* Seats + arrow */}
        <div className="mt-auto flex items-end justify-between gap-6 border-t border-slate-100 pt-6">
          <div className="flex-1">
            <div className="mb-2 h-2 overflow-hidden rounded-full bg-slate-100">
              <div
                className={`h-full rounded-full ${
                  isSoldOut ? "bg-slate-300" : isLow ? "bg-amber-500" : "bg-slate-900"
                }`}
                style={{ width: `${percentLeft}%` }}
              />
            </div>
            <p className="text-sm font-medium text-slate-500">
              {isSoldOut ? (
                <span className="font-bold text-rose-600">Sold out</span>
              ) : (
                <>
                  <span className="font-bold text-slate-900">{available}</span> of {total} seats left
                </>
              )}
            </p>
          </div>
          <span className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-2xl bg-slate-100 text-slate-900 transition-colors group-hover:bg-slate-900 group-hover:text-white">
            <ArrowUpRight className="h-6 w-6" />
          </span>
        </div>
      </div>
    </Link>
  );
};

export default EventCard;
