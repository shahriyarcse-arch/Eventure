import React from "react";
import { Link } from "react-router-dom";
import clsx from "clsx";

const TONES = {
  success: "bg-emerald-500 text-white shadow-emerald-500/30",
  error: "bg-rose-500 text-white shadow-rose-500/30",
  neutral: "bg-slate-900 text-white shadow-slate-900/30",
};

/**
 * Full-height centered screen for results (payment success/fail, 404, ...).
 * actions: [{ to, label, icon, primary }]
 */
export const StatusScreen = ({ icon: Icon, tone = "neutral", eyebrow, title, message, children, actions = [] }) => (
  <section className="container-page flex min-h-[85vh] flex-col items-center justify-center py-20 text-center animate-fade-up">
    <div className={clsx("mb-10 flex h-24 w-24 items-center justify-center rounded-[2rem] shadow-2xl", TONES[tone])}>
      <Icon className="h-12 w-12" />
    </div>

    {eyebrow && <span className="eyebrow">{eyebrow}</span>}
    <h1 className="mt-4 max-w-4xl text-5xl font-black leading-[1.05] tracking-tight text-slate-900 md:text-7xl">
      {title}
    </h1>
    {message && <p className="mt-6 max-w-2xl text-xl leading-relaxed text-slate-500">{message}</p>}

    {children && <div className="mt-12 w-full max-w-2xl">{children}</div>}

    <div className="mt-12 flex flex-col gap-4 sm:flex-row">
      {actions.map(({ to, label, icon: ActionIcon, primary }) => (
        <Link
          key={to}
          to={to}
          className={clsx(
            "inline-flex items-center justify-center gap-3 rounded-2xl px-8 py-4 text-lg font-bold transition-all hover:-translate-y-0.5",
            primary ? "bg-slate-900 text-white hover:bg-black" : "border-2 border-slate-200 text-slate-900 hover:border-slate-900"
          )}
        >
          {ActionIcon && <ActionIcon className="h-5 w-5" />}
          {label}
        </Link>
      ))}
    </div>
  </section>
);
