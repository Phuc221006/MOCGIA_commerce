"use client";

import React, { useEffect } from "react";

export function MobileDrawer({
  open,
  onClose,
  children,
}: {
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true" aria-label="Menu điều hướng">
      <div className="fixed inset-0 bg-black/40" onClick={onClose} />
      <div className="relative z-10 h-full w-64 border-r border-[#e5e2dc] bg-white shadow-xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng menu"
          className="absolute right-3 top-3 rounded p-1.5 text-sm text-[#71717a] hover:bg-stone-100"
        >
          ✕
        </button>
        {children}
      </div>
    </div>
  );
}
