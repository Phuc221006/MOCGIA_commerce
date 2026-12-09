"use client";

import React from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { InventoryClient } from "@/components/admin/inventory/InventoryClient";

export default function AdminInventoryPage() {
  return (
    <AdminShell crumbs={[{ label: "Admin", href: "/admin" }, { label: "Quản lý tồn kho" }]}>
      {(session) => <InventoryClient session={session} />}
    </AdminShell>
  );
}
