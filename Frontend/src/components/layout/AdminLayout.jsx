import React from "react";
import { Link, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  CalendarCheck,
  Ticket,
  ArrowLeft,
} from "lucide-react";

export const AdminLayout = ({ children }) => {
  const location = useLocation();

  const navItems = [
    { label: "Overview & Analytics", path: "/admin", icon: LayoutDashboard },
    { label: "Manage Events", path: "/admin/events", icon: CalendarCheck },
    { label: "Review Bookings", path: "/admin/bookings", icon: Ticket },
  ];

  const isActive = (path) => {
    if (path === "/admin") return location.pathname === "/admin";
    return location.pathname.startsWith(path);
  };

  return (
    <div className="container-page py-16 md:py-20">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-10 mb-12 border-b border-slate-200 gap-6">
        <div>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-base font-semibold text-slate-500 hover:text-slate-900 mb-4 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            Back to Public Site
          </Link>
          <h1 className="text-5xl md:text-6xl font-black text-slate-900 tracking-tight">
            Admin Management Console
          </h1>
          <p className="text-lg text-slate-500 mt-4">
            Real-time analytics, event scheduling, and ticket booking approvals.
          </p>
        </div>
      </div>

      {/* Horizontal tabs: keeps the content area full width for wide tables */}
      <nav className="mb-12 flex gap-2 overflow-x-auto rounded-3xl bg-slate-100 p-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.path);
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex flex-shrink-0 items-center gap-3 rounded-2xl px-6 py-4 text-base font-semibold transition-all ${
                active ? "bg-white text-slate-900 shadow-md" : "text-slate-500 hover:text-slate-900"
              }`}
            >
              <Icon className="h-5 w-5" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <main className="min-w-0">{children}</main>
    </div>
  );
};

