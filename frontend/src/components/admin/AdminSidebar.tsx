"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import React from "react";
import type { AdminSessionContext } from "@/lib/admin-api";
import { ADMIN_NAV_ITEMS } from "./types";

export function AdminSidebar({
  session,
  onNavigate,
}: {
  session: AdminSessionContext | null;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const visibleItems = session
    ? ADMIN_NAV_ITEMS.filter((item) => {
        const hasRole = item.roles.some((r) => session.roles.includes(r));
        if (!hasRole) return false;
        if (item.requiredPermission && !session.permissions.includes(item.requiredPermission)) {
          return false;
        }
        return true;
      })
    : [];

  const groups = Array.from(new Set(visibleItems.map((i) => i.group)));

  return (
    <div className="flex h-full flex-col bg-white">
      <div className="border-b border-[#e5e2dc] px-5 py-4">
        <Link href="/admin" onClick={onNavigate} className="block">
          <div className="text-sm font-bold tracking-wide text-[#7c4d2b]">MỘC GIA ADMIN</div>
          <div className="text-xs text-[#71717a]">Cổng quản trị nội bộ</div>
        </Link>
      </div>
      <nav aria-label="Menu quản trị" className="flex-1 overflow-y-auto px-3 py-3">
        {groups.map((group) => (
          <div key={group} className="mb-3">
            <div className="px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#71717a]">
              {group}
            </div>
            <ul className="space-y-0.5">
              {visibleItems
                .filter((i) => i.group === group)
                .map((item) => {
                  const active =
                    pathname === item.href ||
                    (item.href !== "/admin" && pathname.startsWith(`${item.href}/`));
                  return (
                    <li key={item.id}>
                      <Link
                        href={item.href}
                        onClick={onNavigate}
                        aria-current={active ? "page" : undefined}
                        className={`flex items-center justify-between rounded-md px-2.5 py-2 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-[#7c4d2b] ${
                          active
                            ? "bg-[#f5ede6] font-semibold text-[#7c4d2b]"
                            : "text-[#18181b] hover:bg-[#f8f7f5]"
                        }`}
                      >
                        <span>{item.label}</span>
                        {!item.implemented ? (
                          <span className="ml-2 rounded bg-stone-100 px-1.5 py-0.5 text-[10px] font-medium text-[#71717a]">
                            Sắp ra mắt
                          </span>
                        ) : null}
                      </Link>
                    </li>
                  );
                })}
            </ul>
          </div>
        ))}
      </nav>
    </div>
  );
}
