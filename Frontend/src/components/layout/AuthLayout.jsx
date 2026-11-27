import React from "react";
import { Link } from "react-router-dom";
import { Calendar } from "lucide-react";

const DEFAULT_IMG =
  "https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?q=80&w=2000&auto=format&fit=crop";

/**
 * Split-screen layout for auth pages.
 * Left: big cinematic image with a headline. Right: the form.
 */
export const AuthLayout = ({ title, subtitle, sideTitle, sideText, image = DEFAULT_IMG, children, footer }) => (
  <div className="grid min-h-[calc(100vh-5rem)] grid-cols-1 lg:grid-cols-2">
    {/* Visual side */}
    <div className="relative hidden overflow-hidden bg-black lg:block">
      <img src={image} alt="" className="absolute inset-0 h-full w-full object-cover opacity-60" />
      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 p-16 text-white">
        <h2 className="max-w-xl text-5xl font-black leading-[1.05] xl:text-6xl">{sideTitle}</h2>
        <p className="mt-6 max-w-lg text-xl leading-relaxed text-slate-300">{sideText}</p>
      </div>
    </div>

    {/* Form side */}
    <div className="flex items-center justify-center px-6 py-20 md:px-16">
      <div className="w-full max-w-xl animate-fade-up">
        <Link to="/" className="mb-10 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-900 text-white">
          <Calendar className="h-6 w-6" />
        </Link>
        <h1 className="text-5xl font-black leading-tight tracking-tight text-slate-900 md:text-6xl">{title}</h1>
        {subtitle && <p className="mt-4 text-lg leading-relaxed text-slate-500">{subtitle}</p>}

        <div className="mt-12">{children}</div>

        {footer && <div className="mt-10 border-t border-slate-100 pt-8 text-lg text-slate-500">{footer}</div>}
      </div>
    </div>
  </div>
);
