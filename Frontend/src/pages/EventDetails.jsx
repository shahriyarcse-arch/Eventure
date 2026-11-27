import React, { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { eventService } from "../services/eventService.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { BookingModal } from "../components/events/BookingModal.jsx";
import { Button } from "../components/common/Button.jsx";
import { Spinner } from "../components/common/Loader.jsx";
import { Calendar, Clock, MapPin, Users, ShieldCheck, ArrowLeft, Share2, Ticket } from "lucide-react";

const FALLBACK_IMG =
  "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=2000&auto=format&fit=crop&q=80";

export const EventDetails = () => {
  const { id } = useParams();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [bookingOpen, setBookingOpen] = useState(false);

  const fetchEvent = async () => {
    setLoading(true);
    try {
      const res = await eventService.getEventById(id);
      if (res?.success) setEvent(res.event);
    } catch (error) {
      toast.error(error.message || "Failed to load event details.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvent();
  }, [id]);

  const handleBook = () => {
    if (!isAuthenticated) {
      toast.info("Please sign in or register to book tickets.");
      navigate("/login", { state: { from: { pathname: `/events/${id}` } } });
      return;
    }
    setBookingOpen(true);
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({ title: event?.title, url: window.location.href });
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast.info("Link copied to clipboard!");
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[80vh] items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!event) {
    return (
      <div className="container-page flex min-h-[70vh] flex-col items-center justify-center text-center">
        <h2 className="mb-4 text-5xl font-black text-slate-900">Event not found</h2>
        <p className="mb-10 text-lg text-slate-500">It may have been removed or cancelled.</p>
        <Link to="/" className="rounded-2xl bg-slate-900 px-8 py-4 text-lg font-bold text-white">
          Back to events
        </Link>
      </div>
    );
  }

  const isSoldOut = event.availableSeats <= 0;
  const bookedPercent = Math.round(((event.totalSeats - event.availableSeats) / event.totalSeats) * 100);
  const date = new Date(event.date).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  return (
    <div>
      {/* ---------- CINEMATIC BANNER ---------- */}
      <section className="relative -mt-20 flex min-h-[80vh] items-end overflow-hidden bg-black text-white">
        <img
          src={event.imageUrl}
          alt={event.title}
          onError={(e) => (e.target.src = FALLBACK_IMG)}
          className="absolute inset-0 h-full w-full object-cover opacity-60"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-black/10" />

        <div className="container-page relative z-10 pb-16 pt-40 animate-fade-up">
          <div className="mb-10 flex items-center justify-between">
            <Link to="/" className="glass-pill hover:bg-white/20">
              <ArrowLeft className="h-4 w-4" />
              All events
            </Link>
            <button onClick={handleShare} className="glass-pill hover:bg-white/20">
              <Share2 className="h-4 w-4" />
              Share
            </button>
          </div>

          <span className="glass-pill">{event.category}</span>
          <h1 className="mt-6 max-w-5xl text-5xl font-black leading-[1.05] tracking-tight md:text-7xl">
            {event.title}
          </h1>

          <div className="mt-10 flex flex-wrap gap-x-10 gap-y-4 text-lg text-slate-200">
            <span className="flex items-center gap-3">
              <Calendar className="h-6 w-6 text-brand-300" />
              {date}
            </span>
            {event.time && (
              <span className="flex items-center gap-3">
                <Clock className="h-6 w-6 text-brand-300" />
                {event.time}
              </span>
            )}
            <span className="flex items-center gap-3">
              <MapPin className="h-6 w-6 text-brand-300" />
              {event.location?.venue}, {event.location?.city}
            </span>
          </div>
        </div>
      </section>

      {/* ---------- CONTENT ---------- */}
      <section className="section">
        <div className="container-page grid grid-cols-1 gap-12 lg:grid-cols-3 lg:gap-16">
          {/* Left: about */}
          <div className="space-y-16 lg:col-span-2">
            <div>
              <span className="eyebrow">About this event</span>
              <p className="mt-6 whitespace-pre-line text-xl leading-relaxed text-slate-600">
                {event.description}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
              <InfoCard icon={Calendar} label="When" title={date} sub={event.time ? `Starts at ${event.time}` : null} />
              <InfoCard
                icon={MapPin}
                label="Where"
                title={event.location?.venue}
                sub={[event.location?.address, event.location?.city].filter(Boolean).join(", ")}
              />
            </div>

            {event.organizer && (
              <div className="flex items-center gap-6 rounded-3xl bg-slate-50 p-8">
                <div className="flex h-16 w-16 flex-shrink-0 items-center justify-center rounded-full bg-slate-900 text-2xl font-black text-white">
                  {event.organizer.name?.charAt(0).toUpperCase()}
                </div>
                <div>
                  <p className="text-sm font-bold uppercase tracking-[0.2em] text-slate-400">Organized by</p>
                  <h4 className="mt-1 text-2xl font-black text-slate-900">{event.organizer.name}</h4>
                  <p className="text-base text-slate-500">{event.organizer.email}</p>
                </div>
              </div>
            )}
          </div>

          {/* Right: sticky booking card */}
          <aside>
            <div className="sticky top-28 space-y-8 rounded-3xl bg-slate-950 p-10 text-white shadow-2xl">
              <div>
                <p className="text-base font-medium text-slate-400">Ticket price</p>
                <p className="mt-2 text-6xl font-black tracking-tight">
                  {event.price === 0 ? "Free" : `$${event.price}`}
                </p>
                <p className="mt-1 text-base text-slate-400">per person</p>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between text-base">
                  <span className="flex items-center gap-2 text-slate-300">
                    <Users className="h-5 w-5" />
                    Availability
                  </span>
                  <span className={`font-bold ${isSoldOut ? "text-rose-400" : "text-emerald-400"}`}>
                    {event.availableSeats} / {event.totalSeats} left
                  </span>
                </div>
                <div className="h-3 overflow-hidden rounded-full bg-white/10">
                  <div
                    className={`h-full rounded-full ${
                      isSoldOut ? "bg-rose-500" : bookedPercent > 85 ? "bg-amber-400" : "bg-white"
                    }`}
                    style={{ width: `${bookedPercent}%` }}
                  />
                </div>
              </div>

              <Button
                onClick={handleBook}
                disabled={isSoldOut}
                variant="white"
                size="lg"
                icon={Ticket}
                className="w-full"
              >
                {isSoldOut ? "Sold out" : "Book tickets"}
              </Button>

              <p className="flex items-start gap-3 text-base leading-relaxed text-slate-400">
                <ShieldCheck className="mt-0.5 h-5 w-5 flex-shrink-0 text-brand-300" />
                Checkout is protected with email OTP verification to stop scalpers.
              </p>
            </div>
          </aside>
        </div>
      </section>

      {bookingOpen && (
        <BookingModal
          isOpen={bookingOpen}
          onClose={() => setBookingOpen(false)}
          event={event}
          onBookingSuccess={fetchEvent}
        />
      )}
    </div>
  );
};

const InfoCard = ({ icon: Icon, label, title, sub }) => (
  <div className="rounded-3xl border border-slate-100 p-8">
    <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-900 text-white">
      <Icon className="h-6 w-6" />
    </div>
    <p className="text-sm font-bold uppercase tracking-[0.2em] text-slate-400">{label}</p>
    <p className="mt-2 text-xl font-black text-slate-900">{title}</p>
    {sub && <p className="mt-1 text-base text-slate-500">{sub}</p>}
  </div>
);
