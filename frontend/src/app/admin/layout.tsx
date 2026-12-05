import type { Metadata } from "next";
import React from "react";
import { ToastProvider } from "@/components/admin/ToastProvider";
import "./admin.css";

export const metadata: Metadata = {
  title: "Mộc Gia Admin — Cổng quản trị nội bộ",
  description: "Hệ thống quản trị nội bộ Mộc Gia Commerce",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="mg-admin-root">
      <ToastProvider>{children}</ToastProvider>
    </div>
  );
}
