"use client";

import React from "react";

export function SearchInput({
  value,
  onChange,
  placeholder = "Tìm kiếm...",
  ariaLabel = "Tìm kiếm",
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  ariaLabel?: string;
}) {
  return (
    <input
      type="search"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      aria-label={ariaLabel}
      className="w-full rounded-md border border-[#e5e2dc] bg-white px-3 py-2 text-sm text-[#18181b] placeholder-[#a1a1aa] focus:border-[#7c4d2b] focus:outline-none sm:max-w-xs"
    />
  );
}
