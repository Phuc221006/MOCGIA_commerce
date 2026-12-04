"use client";

import React from "react";
import type { AdminUser } from "@/lib/admin-api";
import { Breadcrumb, type Crumb } from "./Breadcrumb";
import { ROLE_LABELS } from "./types";
import { StatusBadge } from "./StatusBadge";

export function AdminHeader({
  user,
  crumbs,
  onOpenMobileMenu,
  onLogout,
}: {
  user: AdminUser | null;
  crumbs: Crumb[];
  onOpenMobileMenu: () => void;
  onLogout: () => void;
}) {
  const primaryRole = user?.roles[0];

  return (
    <header className="flex h-14 items-center justify-between gap-3 border-b border-[#e5e2dc] bg-white px-4 lg:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Mở menu quản trị"
          className="rounded-md border border-[#e5e2dc] bg-white px-2.5 py-1.5 text-sm font-medium text-[#18181b] hover:bg-stone-50 lg:hidden"
        >
          ☰ Menu
        </button>
        <Breadcrumb items={crumbs} />
      </div>

      {user ? (
        <div className="flex items-center gap-3">
          {primaryRole ? <StatusBadge label={ROLE_LABELS[primaryRole] ?? primaryRole} variant="blue" /> : null}
          <span className="hidden text-xs font-medium text-[#18181b] sm:inline">{user.fullName}</span>
          <button
            type="button"
            onClick={onLogout}
            className="rounded-md border border-[#e5e2dc] bg-white px-3 py-1.5 text-xs font-medium text-[#18181b] hover:bg-stone-50"
          >
            Đăng xuất
          </button>
        </div>
      ) : null}
    </header>
  );
}
