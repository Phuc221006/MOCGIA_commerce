import React from "react";

export function FilterBar({ children }: { children: React.ReactNode }) {
  return (
    <div className="mb-4 flex flex-wrap items-center gap-3 rounded-lg border border-[#e5e2dc] bg-white p-3">
      {children}
    </div>
  );
}
