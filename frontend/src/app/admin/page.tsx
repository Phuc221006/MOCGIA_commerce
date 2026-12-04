"use client";

import React from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { EmptyState } from "@/components/admin/EmptyState";
import { PageHeader } from "@/components/admin/PageHeader";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { ROLE_LABELS } from "@/components/admin/types";

export default function AdminDashboardPage() {
  return (
    <AdminShell crumbs={[{ label: "Admin", href: "/admin" }, { label: "Dashboard tổng quan" }]}>
      {(session) => (
        <div>
          <PageHeader
            title="Dashboard tổng quan"
            description={`Xin chào ${session.user.fullName} (${session.roles.map((r) => ROLE_LABELS[r] ?? r).join(", ")}).`}
            actions={<StatusBadge label="Đã xác thực MFA" variant="green" />}
          />

          <div className="mb-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
            <b>Phạm vi MG-017B/C:</b> API thống kê Dashboard thuộc phân hệ <b>MG-019</b> chưa triển khai ở backend. Giao diện không gọi endpoint chưa tồn tại và không hiển thị số liệu doanh thu giả.
          </div>

          <div className="mb-4 rounded-lg border border-[#e5e2dc] bg-white p-4">
            <div className="text-xs font-semibold uppercase tracking-wide text-[#71717a]">
              Quyền thực tế từ máy chủ (`/api/v1/admin/auth/permissions`)
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              {session.permissions.map((perm) => (
                <StatusBadge key={perm} label={perm} variant="blue" />
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-lg border border-[#e5e2dc] bg-white p-4">
              <div className="text-xs font-medium text-[#71717a]">Doanh số đặt hàng (Ordered GMV)</div>
              <div className="mt-2 text-lg font-bold text-[#18181b]">Chưa triển khai</div>
              <div className="mt-1 text-xs text-[#71717a]">Bao gồm đơn COD chưa thu tiền (tách riêng tiền thực thu)</div>
            </div>

            <div className="rounded-lg border border-[#e5e2dc] bg-white p-4">
              <div className="text-xs font-medium text-[#71717a]">Tiền thực thu (Captured Revenue)</div>
              <div className="mt-2 text-lg font-bold text-emerald-800">Chưa triển khai</div>
              <div className="mt-1 text-xs text-[#71717a]">Chỉ tính đơn có payment_status = PAID</div>
            </div>

            <div className="rounded-lg border border-[#e5e2dc] bg-white p-4">
              <div className="text-xs font-medium text-[#71717a]">Dữ liệu thanh toán mô phỏng</div>
              <div className="mt-2 text-lg font-bold text-[#7c4d2b]">Chưa triển khai</div>
              <div className="mt-1 text-xs text-[#71717a]">Tách biệt hoàn toàn khỏi doanh thu thực tế</div>
            </div>

            <div className="rounded-lg border border-[#e5e2dc] bg-white p-4">
              <div className="text-xs font-medium text-[#71717a]">Đơn chờ xử lý &amp; Cảnh báo kho</div>
              <div className="mt-2 text-lg font-bold text-[#18181b]">Chưa triển khai</div>
              <div className="mt-1 text-xs text-[#71717a]">Đợi API MG-019</div>
            </div>
          </div>

          <div className="mt-5">
            <EmptyState
              title="Biểu đồ & Bảng vận hành chi tiết (MG-019)"
              description="Các biểu đồ theo ngày và danh sách đơn chờ xử lý sẽ hiển thị dữ liệu thật ngay khi backend MG-019 hoàn tất."
            />
          </div>
        </div>
      )}
    </AdminShell>
  );
}
