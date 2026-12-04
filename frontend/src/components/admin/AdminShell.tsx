"use client";

import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";
import { adminApi, AdminApiError, type AdminUser } from "@/lib/admin-api";
import { AdminHeader } from "./AdminHeader";
import { AdminSidebar } from "./AdminSidebar";
import type { Crumb } from "./Breadcrumb";
import { ErrorState } from "./ErrorState";
import { LoadingState } from "./LoadingState";
import { MobileDrawer } from "./MobileDrawer";
import { useToast } from "./ToastProvider";

export function AdminShell({
  crumbs,
  children,
}: {
  crumbs: Crumb[];
  children: (user: AdminUser) => React.ReactNode;
}) {
  const router = useRouter();
  const { push } = useToast();
  const [user, setUser] = useState<AdminUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const handleSessionError = (err: unknown) => {
    if (err instanceof AdminApiError) {
      if (err.status === 401) {
        router.replace("/admin/login");
        return;
      }
      if (err.status === 403) {
        if (err.code === "MFA_SETUP_REQUIRED") {
          router.replace("/admin/mfa/setup");
          return;
        }
        if (err.code === "MFA_REQUIRED") {
          router.replace("/admin/mfa/verify");
          return;
        }
        router.replace("/admin/forbidden");
        return;
      }
      setError(err.message);
    } else {
      setError("Không thể xác minh phiên đăng nhập quản trị.");
    }
  };

  const loadSession = async () => {
    setLoading(true);
    setError(null);
    try {
      const me = await adminApi.getSession();
      if (!me.mfaEnabled) {
        router.replace("/admin/mfa/setup");
        return;
      }
      if (!me.mfaVerified) {
        router.replace("/admin/mfa/verify");
        return;
      }
      setUser(me);
    } catch (err) {
      handleSessionError(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    adminApi
      .getSession()
      .then((me) => {
        if (!active) return;
        if (!me.mfaEnabled) {
          router.replace("/admin/mfa/setup");
          return;
        }
        if (!me.mfaVerified) {
          router.replace("/admin/mfa/verify");
          return;
        }
        setUser(me);
      })
      .catch((err) => {
        if (active) handleSessionError(err);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleLogout = async () => {
    await adminApi.logout();
    push("Đã đăng xuất khỏi Cổng Quản trị.", "info");
    router.replace("/admin/login");
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center p-6">
        <div className="w-full max-w-md">
          <LoadingState message="Đang xác minh phiên đăng nhập quản trị..." />
        </div>
      </div>
    );
  }

  if (error || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center p-6">
        <div className="w-full max-w-lg space-y-4">
          <ErrorState
            title="Chưa thể kết nối phiên quản trị"
            message={error ?? "Vui lòng đăng nhập lại để tiếp tục."}
            onRetry={() => void loadSession()}
          />
          <div className="text-center">
            <button
              type="button"
              onClick={() => router.push("/admin/login")}
              className="rounded-md bg-[#7c4d2b] px-4 py-2 text-sm font-medium text-white hover:bg-[#633c20]"
            >
              Đến trang Đăng nhập Quản trị
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen">
      <a href="#admin-main" className="mg-admin-skip">
        Đến nội dung chính
      </a>
      <aside className="hidden w-60 shrink-0 border-r border-[#e5e2dc] bg-white lg:block">
        <AdminSidebar user={user} />
      </aside>
      <MobileDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)}>
        <AdminSidebar user={user} onNavigate={() => setDrawerOpen(false)} />
      </MobileDrawer>
      <div className="flex min-w-0 flex-1 flex-col">
        <AdminHeader
          user={user}
          crumbs={crumbs}
          onOpenMobileMenu={() => setDrawerOpen(true)}
          onLogout={() => void handleLogout()}
        />
        <main id="admin-main" className="mx-auto w-full max-w-7xl flex-1 p-4 lg:p-6">
          {children(user)}
        </main>
      </div>
    </div>
  );
}
