import React from "react";
import { Link } from "react-router-dom";
import { Calendar, ArrowRight } from "lucide-react";

const COLUMNS = [
  {
    title: "Platform",
    links: [
      { label: "Explore Events", to: "/" },
      { label: "My Tickets", to: "/dashboard" },
      { label: "Create Account", to: "/register" },
    ],
  },
  {
    title: "Categories",
    links: [
      { label: "Technology & AI" },
      { label: "Music & Concerts" },
      { label: "Business & Workshops" },
      { label: "Sports & Esports" },
    ],
  },
];

export const Footer = () => (
  <footer className="mt-auto bg-slate-950 text-white">
    {/* Big CTA band */}
    <div className="container-page border-b border-white/10 py-20 md:py-28">
      <div className="flex flex-col items-start justify-between gap-10 lg:flex-row lg:items-end">
        <h2 className="max-w-3xl text-5xl font-black leading-[1.05] md:text-7xl">
          Your next great night out{" "}
          <span className="text-slate-500">starts here.</span>
        </h2>
        <Link
          to="/register"
          className="inline-flex items-center gap-3 rounded-2xl bg-white px-8 py-4 text-lg font-bold text-slate-900 transition-transform hover:-translate-y-0.5"
        >
          Get Started Free
          <ArrowRight className="h-5 w-5" />
        </Link>
      </div>
    </div>

    {/* Links */}
    <div className="container-page grid grid-cols-1 gap-12 py-16 md:grid-cols-4">
      <div className="space-y-5 md:col-span-2">
        <Link to="/" className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-slate-900">
            <Calendar className="h-5 w-5" />
          </div>
          <span className="text-2xl font-black">Eventure</span>
        </Link>
        <p className="max-w-md text-lg leading-relaxed text-slate-400">
          Discover, reserve, and experience unforgettable events — with 2FA-secured
          bookings and real-time seat allocation.
        </p>
      </div>

      {COLUMNS.map((col) => (
        <div key={col.title}>
          <h4 className="mb-5 text-sm font-bold uppercase tracking-[0.2em] text-slate-500">
            {col.title}
          </h4>
          <ul className="space-y-3 text-lg text-slate-300">
            {col.links.map((l) => (
              <li key={l.label}>
                {l.to ? (
                  <Link to={l.to} className="transition-colors hover:text-white">
                    {l.label}
                  </Link>
                ) : (
                  l.label
                )}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>

    <div className="container-page flex flex-col items-center justify-between gap-4 border-t border-white/10 py-8 text-base text-slate-500 sm:flex-row">
      <p>&copy; {new Date().getFullYear()} Eventure. All rights reserved.</p>
      <p>Built for modern event management.</p>
    </div>
  </footer>
);
