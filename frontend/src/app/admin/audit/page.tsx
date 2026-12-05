"use client";

import React, { useEffect, useState } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { DataTable, type Column } from "@/components/admin/DataTable";
import { EmptyState } from "@/components/admin/EmptyState";
import { ErrorState } from "@/components/admin/ErrorState";
import { LoadingState } from "@/components/admin/LoadingState";
import { PageHeader } from "@/components/admin/PageHeader";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { adminApi, AdminApiError, type AdminAuditEvent } from "@/lib/admin-api";

export default function AdminAuditPage() {
  return (
    <AdminShell crumbs={[{ label: "Admin", href: "/admin" }, { label: "Nhật ký kiểm toán" }]}>
      {(session) => {
        if (!session.roles.includes("ADMIN")) {
          return (
            <EmptyState
              title="Chỉ Quản trị viên (ADMIN) mới xem được Nhật ký kiểm toán"
              description="Tài khoản hiện tại không có quyền truy cập dữ liệu bảo mật này."
            />
          );
        }
        return <AuditBody />;
      }}
    </AdminShell>
  );
}

function AuditBody() {
  const [events, setEvents] = useState<AdminAuditEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    adminApi
      .getAuditEvents(50)
      .then((res) => {
        if (active) setEvents(res);
      })
      .catch((err) => {
        if (active) setError(err instanceof AdminApiError ? err.message : "Không thể tải nhật ký kiểm toán.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const columns: Column<AdminAuditEvent>[] = [
    { key: "createdAt", header: "Thời gian", render: (r) => <span className="font-mono text-xs">{r.createdAt}</span> },
    { key: "eventType", header: "Sự kiện", render: (r) => <b>{r.eventType}</b> },
    {
      key: "outcome",
      header: "Kết quả",
      render: (r) => <StatusBadge label={r.outcome} variant={r.outcome === "SUCCESS" ? "green" : "amber"} />,
    },
    { key: "correlationId", header: "Correlation ID", render: (r) => <span className="font-mono text-xs">{r.correlationId ?? "—"}</span> },
  ];

  return (
    <div>
      <PageHeader title="Nhật ký kiểm toán (Audit Events)" description="Chỉ đọc (append-only), chỉ dành cho ADMIN." />
      {loading ? (
        <LoadingState message="Đang tải nhật ký..." />
      ) : error ? (
        <ErrorState message={error} />
      ) : events.length === 0 ? (
        <EmptyState title="Chưa có sự kiện nào" />
      ) : (
        <DataTable columns={columns} rows={events} rowKey={(r) => r.id} />
      )}
    </div>
  );
}
