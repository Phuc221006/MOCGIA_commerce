"use client";

import React, { useState } from "react";
import { EmptyState } from "@/components/admin/EmptyState";
import { ErrorState } from "@/components/admin/ErrorState";
import { formatVnd, type SalesPoint } from "@/lib/admin-dashboard-api";

export function SalesTrendChart({
  points,
  loading,
  error,
  onRetry,
}: {
  points: SalesPoint[];
  loading: boolean;
  error: string | null;
  onRetry: () => void;
}) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  return (
    <section
      aria-labelledby="sales-trend-heading"
      className="rounded-lg border border-[#e5e2dc] bg-white p-5"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 id="sales-trend-heading" className="text-sm font-bold text-[#18181b]">
            Xu hướng doanh số theo ngày
          </h2>
          <p className="text-xs text-[#71717a]">
            Tách riêng Doanh số đặt hàng (Ordered GMV) và Thanh toán mô phỏng (Demo Simulator).
          </p>
        </div>
        <div className="flex items-center gap-4 text-xs text-[#52525b]">
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-2.5 rounded-sm bg-[#7c4d2b]" />
            Ordered GMV
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-2.5 rounded-sm bg-amber-500" />
            Mô phỏng (Demo)
          </span>
        </div>
      </div>

      {loading ? (
        <div className="h-56 animate-pulse rounded-md bg-stone-100" aria-busy="true" aria-label="Đang tải biểu đồ doanh số" />
      ) : error ? (
        <ErrorState title="Không thể tải xu hướng doanh số" message={error} onRetry={onRetry} />
      ) : points.length === 0 || points.every((p) => p.orderedGmv === 0 && p.simulatedPaid === 0 && p.orderCount === 0) ? (
        <EmptyState
          title="Chưa có đơn hàng xác nhận trong khoảng thời gian này"
          description="Thử mở rộng khoảng ngày để xem dữ liệu xu hướng."
        />
      ) : (
        <div className="relative">
          {hoveredIdx !== null && points[hoveredIdx] ? (
            <div
              role="status"
              className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-md border border-[#e5e2dc] bg-[#faf8f5] px-3 py-2 text-xs text-[#18181b]"
            >
              <span className="font-semibold">Ngày {points[hoveredIdx].date}</span>
              <span>Ordered GMV: <b>{formatVnd(points[hoveredIdx].orderedGmv)}</b></span>
              <span>Mô phỏng: <b>{formatVnd(points[hoveredIdx].simulatedPaid)}</b></span>
              <span>Số đơn xác nhận: <b>{points[hoveredIdx].orderCount}</b></span>
            </div>
          ) : (
            <div className="mb-3 rounded-md border border-transparent px-3 py-2 text-xs text-[#71717a]">
              Di chuột hoặc chạm vào cột để xem chi tiết từng ngày.
            </div>
          )}

          {(() => {
            const maxVal = Math.max(
              1,
              ...points.map((p) => Math.max(p.orderedGmv, p.simulatedPaid))
            );
            const width = Math.max(560, points.length * 22);
            const height = 180;
            const padBottom = 24;
            const chartHeight = height - padBottom;
            const step = width / points.length;
            const barW = Math.max(4, Math.min(10, step * 0.36));

            return (
              <div className="overflow-x-auto">
                <svg
                  viewBox={`0 0 ${width} ${height}`}
                  className="h-52 w-full min-w-[480px]"
                  role="img"
                  aria-label="Biểu đồ cột xu hướng doanh số đặt hàng và thanh toán mô phỏng theo ngày"
                >
                  <line x1="0" y1={chartHeight} x2={width} y2={chartHeight} stroke="#e5e2dc" strokeWidth="1" />
                  <line x1="0" y1={chartHeight / 2} x2={width} y2={chartHeight / 2} stroke="#f3f1ed" strokeWidth="1" strokeDasharray="3 3" />

                  {points.map((pt, idx) => {
                    const xCenter = idx * step + step / 2;
                    const gmvH = Math.max(pt.orderedGmv > 0 ? 3 : 0, (pt.orderedGmv / maxVal) * (chartHeight - 10));
                    const simH = Math.max(pt.simulatedPaid > 0 ? 3 : 0, (pt.simulatedPaid / maxVal) * (chartHeight - 10));
                    const showLabel = points.length <= 14 || idx % Math.ceil(points.length / 8) === 0 || idx === points.length - 1;

                    return (
                      <g
                        key={pt.date}
                        tabIndex={0}
                        aria-label={`Ngày ${pt.date}: Ordered GMV ${formatVnd(pt.orderedGmv)}, Mô phỏng ${formatVnd(pt.simulatedPaid)}, ${pt.orderCount} đơn`}
                        onMouseEnter={() => setHoveredIdx(idx)}
                        onFocus={() => setHoveredIdx(idx)}
                        onMouseLeave={() => setHoveredIdx(null)}
                        className="cursor-pointer outline-none"
                      >
                        <rect
                          x={xCenter - barW - 1}
                          y={chartHeight - gmvH}
                          width={barW}
                          height={gmvH}
                          rx="2"
                          fill={hoveredIdx === idx ? "#5e381e" : "#7c4d2b"}
                        />
                        <rect
                          x={xCenter + 1}
                          y={chartHeight - simH}
                          width={barW}
                          height={simH}
                          rx="2"
                          fill={hoveredIdx === idx ? "#d97706" : "#f59e0b"}
                        />
                        {showLabel ? (
                          <text
                            x={xCenter}
                            y={height - 6}
                            textAnchor="middle"
                            fontSize="9"
                            fill="#71717a"
                          >
                            {pt.date.slice(5)}
                          </text>
                        ) : null}
                      </g>
                    );
                  })}
                </svg>
              </div>
            );
          })()}
        </div>
      )}
    </section>
  );
}
