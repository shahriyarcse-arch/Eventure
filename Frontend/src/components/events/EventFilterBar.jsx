import React from "react";
import { Search, MapPin, RotateCcw } from "lucide-react";
import clsx from "clsx";

const CATEGORIES = ["All", "Technology", "Music", "Business", "Sports", "Workshop", "Arts", "Other"];

const fieldClass =
  "w-full rounded-2xl border-2 border-transparent bg-slate-100 py-4 pl-14 pr-5 text-lg text-slate-900 placeholder:text-slate-400 transition-all focus:border-slate-900 focus:bg-white focus:outline-none";

export const EventFilterBar = ({ search, setSearch, category, setCategory, city, setCity, onReset }) => {
  const hasFilters = search || category !== "All" || city;

  return (
    <div className="space-y-8">
      {/* Search + city */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="relative md:col-span-2">
          <Search className="pointer-events-none absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search events by title or keyword"
            className={fieldClass}
          />
        </div>
        <div className="relative">
          <MapPin className="pointer-events-none absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="Any city"
            className={fieldClass}
          />
        </div>
      </div>

      {/* Category chips */}
      <div className="flex flex-wrap items-center gap-3">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className={clsx(
              "rounded-full px-6 py-3 text-base font-semibold transition-all",
              category === cat
                ? "bg-slate-900 text-white shadow-lg shadow-slate-900/20"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900"
            )}
          >
            {cat}
          </button>
        ))}

        {hasFilters && (
          <button
            onClick={onReset}
            className="ml-auto inline-flex items-center gap-2 px-4 py-3 text-base font-semibold text-slate-500 hover:text-rose-600"
          >
            <RotateCcw className="h-5 w-5" />
            Reset
          </button>
        )}
      </div>
    </div>
  );
};
