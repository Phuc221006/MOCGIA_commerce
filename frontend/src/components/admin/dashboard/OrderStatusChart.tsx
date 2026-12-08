"use client";

import React from "react";
import { EmptyState } from "@/components/admin/EmptyState";
import { ErrorState } from "@/components/admin/ErrorState";
import type { StatusCount } from "@/lib/admin-dashboard-api";

const STATUS_META: Record<string, { label: string; color: string }> = {
  CONFIRMED: { label: "Đã xác nhận (CONFIRMED)", color: "bg-emerald-600" },
  PENDING_PAYMENT: { label: "Chờ thanh toán (PENDING_PAYMENT)", color: "bg-amber-500" },
  EXPIRED: { label: "Hết hạn giữ chỗ (EXPIRED)", color: "bg-stone-400" },
};

export function OrderStatusChart({
  statuses,
  loading,
  error,
  onRetry,
}: {
  statuses: StatusCount[];
  loading: boolean;
  error: string | null;
  onRetry: () => void;
}) {
  const total = statuses.reduce((acc, s) => acc + s.count, 0);

  return (
    <section
      aria-labelledby="order-status-heading"
      className="rounded-lg border border-[#e5e2dc] bg-white p-5"
    >
      <div className="mb-4">
        <h2 id="order-status-heading" className="text-sm font-bold text-[#18181b]">
          Phân bố trạng thái đơn hàng
        </h2>
        <p className="text-xs text-[#71717a]">
          Tổng hợp tất cả đơn hàng phát sinh trong kỳ theo trạng thái.
        </p>
      </div>

      {loading ? (
        <div className="space-y-3" aria-busy="true" aria-label="Đang tải phân bố đơn hàng">
          <div className="h-8 animate-pulse rounded bg-stone-100" />
          <div className="h-8 animate-pulse rounded bg-stone-100" />
          <div className="h-8 animate-pulse rounded bg-stone-100" />
        </div>
      ) : error ? (
        <ErrorState title="Không thể tải phân bố trạng thái" message={error} onRetry={onRetry} />
      ) : total === 0 ? (
        <EmptyState
          title="Chưa có đơn hàng trong khoảng thời gian này"
          description="Khi có đơn hàng phát sinh, tỷ lệ từng trạng thái sẽ hiển thị tại đây."
        />
      ) : (
        <div className="space-y-3.5" role="img" aria-label={`Phân bố ${total} đơn hàng theo trạng thái`}>
          {statuses.map((row) => {
            const meta = STATUS_META[row.status] ?? { label: row.status, color: "bg-[#7c4d2b]" };
            const pct = total > 0 ? Math.round((row.count / total) * 100) : 0;
            return (
              <div key={row.status}>
                <div className="mb-1 flex items-center justify-between text-xs">
                  <span className="font-medium text-[#18181b]">{meta.label}</span>
                  <span className="font-semibold text-[#52525b]">
                    {row.count} đơn ({pct}%)
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-stone-100">
                  <div
                    className={`h-full rounded-full transition-all ${meta.color}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
          <div className="border-t border-[#e5e2dc] pt-2 text-right text-xs text-[#71717a]">
            Tổng trong kỳ: <b className="text-[#18181b]">{total}</b> đơn hàng
          </div>
        </div>
      )}
    </section>
  );
}
