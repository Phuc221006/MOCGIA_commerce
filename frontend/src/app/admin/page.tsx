"use client";

import React from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { DashboardClient } from "@/components/admin/dashboard/DashboardClient";

export default function AdminDashboardPage() {
  return (
    <AdminShell crumbs={[{ label: "Admin", href: "/admin" }, { label: "Dashboard tổng quan" }]}>
      {(session) => <DashboardClient session={session} />}
    </AdminShell>
  );
}
