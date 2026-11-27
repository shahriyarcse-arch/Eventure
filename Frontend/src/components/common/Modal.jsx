import React, { useEffect } from "react";
import { X } from "lucide-react";
import clsx from "clsx";

export const Modal = ({ isOpen, onClose, title, children, maxWidth = "max-w-2xl" }) => {
  // Close on Escape
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && isOpen && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, onClose]);

  // Lock page scroll while open
  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "unset";
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-md" onClick={onClose} />

      <div className="flex min-h-full items-center justify-center p-4 sm:p-8">
        <div
          className={clsx(
            "relative w-full overflow-hidden rounded-3xl bg-white text-left shadow-2xl animate-fade-up",
            maxWidth
          )}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between border-b border-slate-100 px-8 py-6">
            <h3 className="text-2xl font-black text-slate-900">{title}</h3>
            <button
              onClick={onClose}
              aria-label="Close"
              className="rounded-full p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-900"
            >
              <X className="h-6 w-6" />
            </button>
          </div>
          <div className="p-8">{children}</div>
        </div>
      </div>
    </div>
  );
};
