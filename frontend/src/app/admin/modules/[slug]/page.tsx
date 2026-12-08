"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import React, { Suspense } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { EmptyState } from "@/components/admin/EmptyState";
import { LoadingState } from "@/components/admin/LoadingState";
import { PageHeader } from "@/components/admin/PageHeader";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { ADMIN_NAV_ITEMS } from "@/components/admin/types";

function AdminModuleContent() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug ?? "";
  const item = ADMIN_NAV_ITEMS.find((i) => i.id === slug);
  const title = item ? item.label : "Phân hệ quản trị";

  return (
    <AdminShell
      crumbs={[
        { label: "Admin", href: "/admin" },
        { label: item?.group ?? "Phân hệ" },
        { label: title },
      ]}
    >
      {(session) => {
        const hasRole = item ? item.roles.some((r) => session.roles.includes(r)) : false;
        const hasPerm = !item?.requiredPermission || session.permissions.includes(item.requiredPermission);
        const permitted = hasRole && hasPerm;
        if (item && !permitted) {
          return (
            <EmptyState
              title="Không có quyền truy cập phân hệ này"
              description="Vai trò hiện tại của bạn không được cấp quyền sử dụng chức năng này."
              action={
                <Link href="/admin" className="rounded-md bg-[#7c4d2b] px-4 py-2 text-sm font-medium text-white">
                  Quay về Dashboard
                </Link>
              }
            />
          );
        }
        return (
          <div>
            <PageHeader
              title={title}
              description="Phân hệ thuộc lộ trình MG-018 đến MG-023."
              actions={<StatusBadge label="Chưa triển khai" variant="amber" />}
            />
            <EmptyState
              title="Chức năng đang được phát triển"
              description="Thiết kế giao diện và API contract đã sẵn sàng tại docs/admin-portal/. Phân hệ sẽ được kích hoạt ở các sprint tiếp theo."
              action={
                <Link
                  href="/admin"
                  className="inline-block rounded-md border border-[#e5e2dc] bg-white px-4 py-2 text-sm font-medium text-[#18181b] hover:bg-stone-50"
                >
                  ← Quay về Dashboard
                </Link>
              }
            />
          </div>
        );
      }}
    </AdminShell>
  );
}

export default function AdminModulePlaceholderPage() {
  return (
    <Suspense fallback={<LoadingState message="Đang tải phân hệ..." />}>
      <AdminModuleContent />
    </Suspense>
  );
}
