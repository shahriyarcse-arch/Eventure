import React, { useEffect, useState } from "react";
import { eventService } from "../services/eventService.js";
import { EventCard } from "../components/events/EventCard.jsx";
import { EventFilterBar } from "../components/events/EventFilterBar.jsx";
import { EventCardSkeleton } from "../components/common/Loader.jsx";
import { EmptyState } from "../components/common/EmptyState.jsx";
import { Search, Zap, Ticket, ShieldCheck, Sparkles, ArrowDown } from "lucide-react";

const HERO_IMG =
  "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?q=80&w=3000&auto=format&fit=crop";

const FEATURES = [
  {
    icon: Zap,
    title: "Book in seconds",
    text: "A checkout built for speed — reserve seats instantly, even when an event is in high demand.",
  },
  {
    icon: Ticket,
    title: "All tickets, one place",
    text: "Multi-ticket orders, instant booking codes and a clean dashboard for everything you've booked.",
  },
  {
    icon: ShieldCheck,
    title: "Secured with 2FA",
    text: "Email OTP verification and atomic seat locking stop double-bookings and ticket scalpers.",
  },
];

export const Home = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [city, setCity] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalEvents, setTotalEvents] = useState(0);

  const fetchEvents = async () => {
    setLoading(true);
    try {
      const params = { page, limit: 9 };
      if (search.trim()) params.search = search.trim();
      if (category !== "All") params.category = category;
      if (city.trim()) params.city = city.trim();

      const res = await eventService.getEvents(params);
      if (res?.success) {
        setEvents(res.events || []);
        setTotalPages(res.totalPages || 1);
        setTotalEvents(res.totalEvents || 0);
      }
    } catch (error) {
      console.error("Failed to load events:", error);
    } finally {
      setLoading(false);
    }
  };

  // Debounce: refetch 350ms after any filter changes
  useEffect(() => {
    const timer = setTimeout(fetchEvents, 350);
    return () => clearTimeout(timer);
  }, [search, category, city, page]);

  // Any filter change sends the user back to page 1
  const withPageReset = (setter) => (value) => {
    setter(value);
    setPage(1);
  };

  const handleReset = () => {
    setSearch("");
    setCategory("All");
    setCity("");
    setPage(1);
  };

  return (
    <div className="flex flex-col">
      {/* ---------- HERO ---------- */}
      <section className="relative -mt-20 flex min-h-[90vh] items-center overflow-hidden bg-black text-white">
        <img src={HERO_IMG} alt="" className="absolute inset-0 h-full w-full object-cover opacity-50" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-black" />
        <div className="pointer-events-none absolute -top-40 left-1/2 h-[600px] w-[600px] -translate-x-1/2 rounded-full bg-brand-600/30 blur-[140px]" />

        <div className="container-page relative z-10 flex flex-col items-center pb-20 pt-40 text-center animate-fade-up">
          <span className="glass-pill">
            <Sparkles className="h-4 w-4 text-brand-300" />
            Live events, reimagined
          </span>

          <h1 className="mt-8 max-w-5xl text-5xl font-black leading-[1.02] tracking-tight sm:text-6xl md:text-7xl lg:text-8xl">
            Find your next
            <br />
            <span className="bg-gradient-to-r from-white via-brand-200 to-brand-400 bg-clip-text text-transparent">
              unforgettable
            </span>{" "}
            night.
          </h1>

          <p className="mt-8 max-w-2xl text-lg leading-relaxed text-slate-300 md:text-xl">
            Tech summits, live music, hands-on workshops. Discover what's happening near you and
            lock in your seat in seconds.
          </p>

          {/* Hero search */}
          <div className="relative mt-12 w-full max-w-3xl">
            <Search className="pointer-events-none absolute left-7 top-1/2 h-6 w-6 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => withPageReset(setSearch)(e.target.value)}
              placeholder="Search events, artists or venues"
              className="w-full rounded-full border border-white/20 bg-white py-6 pl-16 pr-8 text-lg font-medium text-slate-900 shadow-2xl placeholder:text-slate-400 focus:outline-none focus:ring-4 focus:ring-brand-500/40"
            />
          </div>

          <a
            href="#events"
            className="mt-16 inline-flex items-center gap-2 text-base font-semibold text-white/60 transition-colors hover:text-white"
          >
            Browse all events
            <ArrowDown className="h-5 w-5 animate-bounce" />
          </a>
        </div>
      </section>

      {/* ---------- FEATURES ---------- */}
      <section className="section bg-white">
        <div className="container-page">
          <div className="mb-16 max-w-3xl">
            <span className="eyebrow">Why Eventure</span>
            <h2 className="mt-4 text-4xl font-black leading-tight text-slate-900 md:text-6xl">
              Booking tickets should feel effortless.
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            {FEATURES.map(({ icon: Icon, title, text }) => (
              <div
                key={title}
                className="rounded-3xl bg-slate-50 p-10 transition-all duration-300 hover:-translate-y-1 hover:bg-slate-900 hover:text-white group"
              >
                <div className="mb-8 flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-900 text-white transition-colors group-hover:bg-white group-hover:text-slate-900">
                  <Icon className="h-8 w-8" />
                </div>
                <h3 className="mb-3 text-2xl font-black">{title}</h3>
                <p className="text-lg leading-relaxed text-slate-500 group-hover:text-slate-300">
                  {text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- EVENTS ---------- */}
      <section id="events" className="section scroll-mt-20 border-t border-slate-100 bg-white">
        <div className="container-page space-y-12">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <span className="eyebrow">Upcoming</span>
              <h2 className="mt-4 text-4xl font-black text-slate-900 md:text-6xl">
                {category === "All" ? "All events" : `${category} events`}
              </h2>
            </div>
            <p className="text-lg text-slate-500">
              Showing <strong className="text-slate-900">{events.length}</strong> of{" "}
              <strong className="text-slate-900">{totalEvents}</strong> experiences
            </p>
          </div>

          <EventFilterBar
            search={search}
            setSearch={withPageReset(setSearch)}
            category={category}
            setCategory={withPageReset(setCategory)}
            city={city}
            setCity={withPageReset(setCity)}
            onReset={handleReset}
          />

          {loading ? (
            <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
              {[...Array(6)].map((_, i) => (
                <EventCardSkeleton key={i} />
              ))}
            </div>
          ) : events.length > 0 ? (
            <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
              {events.map((event) => (
                <EventCard key={event._id} event={event} />
              ))}
            </div>
          ) : (
            <EmptyState
              title="No events found"
              message="Nothing matches those filters yet. Try a different keyword or city."
              actionLabel="Reset filters"
              onAction={handleReset}
            />
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-4 pt-8">
              <PageButton onClick={() => setPage((p) => p - 1)} disabled={page <= 1}>
                Previous
              </PageButton>
              <span className="px-4 text-lg font-semibold text-slate-500">
                Page <span className="text-slate-900">{page}</span> of {totalPages}
              </span>
              <PageButton onClick={() => setPage((p) => p + 1)} disabled={page >= totalPages}>
                Next
              </PageButton>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

const PageButton = ({ children, ...props }) => (
  <button
    {...props}
    className="rounded-2xl border-2 border-slate-200 bg-white px-8 py-4 text-base font-bold text-slate-900 transition-colors hover:border-slate-900 disabled:pointer-events-none disabled:opacity-40"
  >
    {children}
  </button>
);

export default Home;
