import React from "react";

export function LoadingState({ message = "Đang tải dữ liệu..." }: { message?: string }) {
  return (
    <div role="status" className="flex flex-col items-center justify-center rounded-lg border border-[#e5e2dc] bg-white p-10 text-center">
      <div className="mb-3 h-7 w-7 animate-spin rounded-full border-2 border-[#e5e2dc] border-t-[#7c4d2b]" />
      <p className="text-sm text-[#71717a]">{message}</p>
    </div>
  );
}
