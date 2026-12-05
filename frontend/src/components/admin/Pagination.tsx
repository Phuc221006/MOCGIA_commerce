"use client";

import React from "react";

export function Pagination({
  page,
  totalPages,
  onPageChange,
}: {
  page: number;
  totalPages: number;
  onPageChange: (nextPage: number) => void;
}) {
  if (totalPages <= 1) return null;
  return (
    <div className="mt-4 flex items-center justify-between text-xs text-[#71717a] sm:text-sm">
      <span>
        Trang <b>{page}</b> / {totalPages}
      </span>
      <div className="flex gap-2">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className="rounded-md border border-[#e5e2dc] bg-white px-3 py-1.5 font-medium text-[#18181b] disabled:opacity-40"
        >
          Trước
        </button>
        <button
          type="button"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          className="rounded-md border border-[#e5e2dc] bg-white px-3 py-1.5 font-medium text-[#18181b] disabled:opacity-40"
        >
          Sau
        </button>
      </div>
    </div>
  );
}
