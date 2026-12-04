"use client";

import React, { useEffect, useState } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { EmptyState } from "@/components/admin/EmptyState";
import { ErrorState } from "@/components/admin/ErrorState";
import { LoadingState } from "@/components/admin/LoadingState";
import { PageHeader } from "@/components/admin/PageHeader";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { ROLE_LABELS } from "@/components/admin/types";
import { adminApi, AdminApiError, type DashboardSummary } from "@/lib/admin-api";

function formatVnd(amount: number | null): string {
  if (amount === null || amount === undefined) return "Chưa triển khai";
  return `${amount.toLocaleString("vi-VN")} ₫`;
}

export default function AdminDashboardPage() {
  return (
    <AdminShell crumbs={[{ label: "Admin", href: "/admin" }, { label: "Dashboard tổng quan" }]}>
      {(user) => <DashboardBody userName={user.fullName} roles={user.roles} />}
    </AdminShell>
  );
}

function DashboardBody({ userName, roles }: { userName: string; roles: string[] }) {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [unimplemented, setUnimplemented] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    adminApi
      .getDashboardSummary()
      .then((res) => {
        if (!active) return;
        setSummary(res);
      })
      .catch((err) => {
        if (!active) return;
        if (err instanceof AdminApiError && err.status === 404) {
          setUnimplemented(true);
        } else {
          setError(err instanceof AdminApiError ? err.message : "Không thể tải dữ liệu Dashboard.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div>
      <PageHeader
        title="Dashboard tổng quan"
        description={`Xin chào ${userName} (${roles.map((r) => ROLE_LABELS[r as keyof typeof ROLE_LABELS] ?? r).join(", ")}). Số liệu phân tách rõ doanh số đặt hàng, tiền thực thu và dữ liệu mô phỏng.`}
        actions={<StatusBadge label="Nền tảng MG-017B" variant="blue" />}
      />

      {loading ? (
        <LoadingState message="Đang tải chỉ số vận hành..." />
      ) : error ? (
        <ErrorState message={error} />
      ) : (
        <>
          {unimplemented || !summary?.implemented ? (
            <div className="mb-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
              <b>Thông báo phạm vi MG-017B:</b> API thống kê chi tiết Dashboard thuộc phân hệ <b>MG-019</b> đang chờ triển khai ở backend. Giao diện không hiển thị số liệu doanh thu giả.
            </div>
          ) : null}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-lg border border-[#e5e2dc] bg-white p-4">
              <div className="text-xs font-medium text-[#71717a]">Doanh số đặt hàng (Ordered GMV)</div>
              <div className="mt-2 text-lg font-bold text-[#18181b]">
                {formatVnd(summary?.orderedGmvVnd ?? null)}
              </div>
              <div className="mt-1 text-xs text-[#71717a]">Bao gồm đơn COD chưa thu tiền (tách riêng tiền thực thu)</div>
            </div>

            <div className="rounded-lg border border-[#e5e2dc] bg-white p-4">
              <div className="text-xs font-medium text-[#71717a]">Tiền thực thu (Captured Revenue)</div>
              <div className="mt-2 text-lg font-bold text-emerald-800">
                {formatVnd(summary?.capturedRevenueVnd ?? null)}
              </div>
              <div className="mt-1 text-xs text-[#71717a]">Chỉ tính đơn có payment_status = PAID</div>
            </div>

            <div className="rounded-lg border border-[#e5e2dc] bg-white p-4">
              <div className="text-xs font-medium text-[#71717a]">Dữ liệu thanh toán mô phỏng</div>
              <div className="mt-2 text-lg font-bold text-[#7c4d2b]">
                {formatVnd(summary?.simulatorGmvVnd ?? null)}
              </div>
              <div className="mt-1 text-xs text-[#71717a]">Tách biệt hoàn toàn khỏi doanh thu thực tế</div>
            </div>

            <div className="rounded-lg border border-[#e5e2dc] bg-white p-4">
              <div className="text-xs font-medium text-[#71717a]">Đơn chờ xử lý &amp; Cảnh báo kho</div>
              <div className="mt-2 text-lg font-bold text-[#18181b]">
                {summary?.pendingOrdersCount !== null && summary?.pendingOrdersCount !== undefined
                  ? `${summary.pendingOrdersCount} đơn`
                  : "Chưa triển khai"}
              </div>
              <div className="mt-1 text-xs text-[#71717a]">
                Tồn kho thấp:{" "}
                {summary?.lowStockSkuCount !== null && summary?.lowStockSkuCount !== undefined
                  ? `${summary.lowStockSkuCount} SKU`
                  : "Chưa triển khai"}
              </div>
            </div>
          </div>

          <div className="mt-5">
            <EmptyState
              title="Biểu đồ & Bảng vận hành chi tiết (MG-019)"
              description="Các biểu đồ theo ngày và danh sách đơn chờ xử lý sẽ hiển thị dữ liệu thật ngay khi backend MG-019 hoàn tất."
            />
          </div>
        </>
      )}
    </div>
  );
}
