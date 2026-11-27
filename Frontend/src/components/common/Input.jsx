import React, { forwardRef, useId } from "react";
import clsx from "clsx";

export const Input = forwardRef(
  (
    { label, error, helperText, icon: Icon, className = "", containerClassName = "", id, ...props },
    ref
  ) => {
    const autoId = useId();
    const inputId = id || props.name || autoId;

    return (
      <div className={clsx("w-full space-y-2", containerClassName)}>
        {label && (
          <label htmlFor={inputId} className="block text-base font-semibold text-slate-800">
            {label}
          </label>
        )}

        <div className="relative">
          {Icon && (
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-5 text-slate-400">
              <Icon className="h-5 w-5" />
            </div>
          )}
          <input
            id={inputId}
            ref={ref}
            className={clsx(
              "block w-full rounded-2xl border-2 bg-slate-50 py-4 text-base text-slate-900 placeholder:text-slate-400",
              "transition-all focus:bg-white focus:outline-none focus:ring-4",
              Icon ? "pl-14 pr-5" : "px-5",
              error
                ? "border-rose-300 focus:border-rose-500 focus:ring-rose-500/15"
                : "border-transparent focus:border-slate-900 focus:ring-slate-900/10",
              className
            )}
            {...props}
          />
        </div>

        {error ? (
          <p className="text-sm font-medium text-rose-600">{error}</p>
        ) : helperText ? (
          <p className="text-sm text-slate-500">{helperText}</p>
        ) : null}
      </div>
    );
  }
);

Input.displayName = "Input";
