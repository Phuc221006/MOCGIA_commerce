import React from "react";

type Variant = "green" | "amber" | "red" | "blue" | "gray";

const STYLES: Record<Variant, string> = {
  green: "bg-emerald-50 text-emerald-800 border-emerald-200",
  amber: "bg-amber-50 text-amber-800 border-amber-200",
  red: "bg-red-50 text-red-800 border-red-200",
  blue: "bg-blue-50 text-blue-800 border-blue-200",
  gray: "bg-stone-100 text-stone-700 border-stone-200",
};

export function StatusBadge({ label, variant = "gray" }: { label: string; variant?: Variant }) {
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${STYLES[variant]}`}>
      {label}
    </span>
  );
}
