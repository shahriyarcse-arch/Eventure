import React, { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";
import { Calendar, Ticket, LayoutDashboard, LogOut, Menu, X, ShieldCheck } from "lucide-react";
import clsx from "clsx";

/* Pages that start with a dark full-bleed hero -> navbar starts transparent with white text */
const hasDarkHero = (path) => path === "/" || path.startsWith("/events/");

export const Navbar = () => {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  // Track scroll so the bar becomes solid after the hero
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close menus whenever the route changes
  useEffect(() => {
    setMobileOpen(false);
    setMenuOpen(false);
  }, [location.pathname]);

  const transparent = hasDarkHero(location.pathname) && !scrolled && !mobileOpen;

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const links = [
    { to: "/", label: "Explore", show: true },
    { to: "/dashboard", label: "My Tickets", show: isAuthenticated },
    { to: "/admin", label: "Admin", show: isAdmin },
  ].filter((l) => l.show);

  const linkClass = ({ isActive }) =>
    clsx(
      "rounded-full px-5 py-2.5 text-base font-semibold transition-colors",
      transparent
        ? isActive
          ? "bg-white/15 text-white"
          : "text-white/75 hover:text-white"
        : isActive
        ? "bg-slate-900 text-white"
        : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
    );

  return (
    <header
      className={clsx(
        "fixed inset-x-0 top-0 z-40 transition-all duration-300",
        transparent
          ? "bg-transparent"
          : "border-b border-slate-200/70 bg-white/80 backdrop-blur-xl"
      )}
    >
      <div className="container-page flex h-20 items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-3">
          <div
            className={clsx(
              "flex h-11 w-11 items-center justify-center rounded-2xl",
              transparent ? "bg-white text-slate-900" : "bg-slate-900 text-white"
            )}
          >
            <Calendar className="h-5 w-5" />
          </div>
          <span
            className={clsx(
              "text-2xl font-black tracking-tight",
              transparent ? "text-white" : "text-slate-900"
            )}
          >
            Eventure
          </span>
        </Link>

        {/* Desktop links */}
        <nav className="hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.to === "/"} className={linkClass}>
              {l.label}
            </NavLink>
          ))}
        </nav>

        {/* Desktop right side */}
        <div className="hidden items-center gap-3 md:flex">
          {isAuthenticated ? (
            <div className="relative">
              <button
                onClick={() => setMenuOpen(!menuOpen)}
                className={clsx(
                  "flex items-center gap-3 rounded-full py-1.5 pl-1.5 pr-5 transition-colors",
                  transparent ? "bg-white/10 hover:bg-white/20" : "bg-slate-100 hover:bg-slate-200"
                )}
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-600 text-base font-bold text-white">
                  {user?.name?.charAt(0).toUpperCase() || "U"}
                </span>
                <span
                  className={clsx(
                    "text-base font-semibold",
                    transparent ? "text-white" : "text-slate-900"
                  )}
                >
                  {user?.name?.split(" ")[0]}
                </span>
              </button>

              {menuOpen && (
                <div
                  className="absolute right-0 mt-3 w-72 overflow-hidden rounded-3xl border border-slate-100 bg-white p-2 shadow-2xl animate-fade-up"
                  onMouseLeave={() => setMenuOpen(false)}
                >
                  <div className="px-4 py-4">
                    <p className="text-sm text-slate-500">Signed in as</p>
                    <p className="truncate text-base font-bold text-slate-900">{user?.email}</p>
                  </div>
                  <MenuLink to="/dashboard" icon={Ticket}>My Bookings</MenuLink>
                  {isAdmin && (
                    <MenuLink to="/admin" icon={LayoutDashboard}>Admin Dashboard</MenuLink>
                  )}
                  <button
                    onClick={handleLogout}
                    className="flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-base font-semibold text-rose-600 hover:bg-rose-50"
                  >
                    <LogOut className="h-5 w-5" />
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link
                to="/login"
                className={clsx(
                  "px-4 py-2.5 text-base font-semibold",
                  transparent ? "text-white/80 hover:text-white" : "text-slate-600 hover:text-slate-900"
                )}
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className={clsx(
                  "rounded-full px-6 py-3 text-base font-bold transition-all active:scale-[0.98]",
                  transparent
                    ? "bg-white text-slate-900 hover:bg-slate-100"
                    : "bg-slate-900 text-white hover:bg-black"
                )}
              >
                Get Started
              </Link>
            </>
          )}
        </div>

        {/* Mobile toggle */}
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle menu"
          className={clsx(
            "rounded-2xl p-2.5 md:hidden",
            transparent ? "text-white hover:bg-white/10" : "text-slate-900 hover:bg-slate-100"
          )}
        >
          {mobileOpen ? <X className="h-7 w-7" /> : <Menu className="h-7 w-7" />}
        </button>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="space-y-2 border-t border-slate-100 bg-white px-6 pb-8 pt-4 md:hidden">
          {links.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              className="block rounded-2xl px-4 py-4 text-xl font-bold text-slate-900 hover:bg-slate-50"
            >
              {l.label}
            </Link>
          ))}

          <div className="border-t border-slate-100 pt-4">
            {isAuthenticated ? (
              <button
                onClick={handleLogout}
                className="flex w-full items-center gap-3 rounded-2xl px-4 py-4 text-xl font-bold text-rose-600 hover:bg-rose-50"
              >
                <LogOut className="h-6 w-6" />
                Sign Out
              </button>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <Link
                  to="/login"
                  className="rounded-2xl border-2 border-slate-200 py-4 text-center text-lg font-bold text-slate-900"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="rounded-2xl bg-slate-900 py-4 text-center text-lg font-bold text-white"
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

const MenuLink = ({ to, icon: Icon, children }) => (
  <Link
    to={to}
    className="flex items-center gap-3 rounded-2xl px-4 py-3 text-base font-semibold text-slate-700 hover:bg-slate-50"
  >
    <Icon className="h-5 w-5 text-slate-400" />
    {children}
  </Link>
);
