"use client";

import React from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { OrdersClient } from "@/components/admin/orders/OrdersClient";

export default function AdminOrdersPage() {
  return (
    <AdminShell crumbs={[{ label: "Admin", href: "/admin" }, { label: "Quản lý đơn hàng" }]}>
      {(session) => <OrdersClient session={session} />}
    </AdminShell>
  );
}
