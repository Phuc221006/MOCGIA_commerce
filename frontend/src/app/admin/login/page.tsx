"use client";

import { useRouter } from "next/navigation";
import React, { useState } from "react";
import { FormField } from "@/components/admin/FormField";
import { useToast } from "@/components/admin/ToastProvider";
import { adminApi, AdminApiError } from "@/lib/admin-api";

export default function AdminLoginPage() {
  const router = useRouter();
  const { push } = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const validate = (): boolean => {
    const next: Record<string, string> = {};
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = "Vui lòng nhập email nội bộ hợp lệ.";
    }
    if (!password) {
      next.password = "Vui lòng nhập mật khẩu.";
    }
    setFieldErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!validate()) return;

    setBusy(true);
    try {
      const res = await adminApi.login(email.trim(), password);
      if (res.status === "MFA_SETUP_REQUIRED") {
        push("Tài khoản cần thiết lập xác thực hai bước (MFA).", "info");
        router.push("/admin/mfa/setup");
        return;
      }
      if (res.status === "MFA_REQUIRED") {
        router.push("/admin/mfa/verify");
        return;
      }
      if (res.status === "AUTHENTICATED") {
        if (!res.user.mfaVerified) {
          router.push("/admin/mfa/verify");
          return;
        }
        push("Đăng nhập quản trị thành công.", "success");
        router.push("/admin");
      }
    } catch (err) {
      if (err instanceof AdminApiError) {
        if (err.status === 403 && err.code === "ADMIN_ACCESS_DENIED") {
          router.push("/admin/forbidden");
          return;
        }
        setError(err.message);
        if (Object.keys(err.fieldErrors).length > 0) {
          setFieldErrors(err.fieldErrors);
        }
      } else {
        setError("Không thể kết nối máy chủ. Vui lòng thử lại.");
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-md rounded-xl border border-[#e5e2dc] bg-white p-7 shadow-sm">
        <div className="mb-6">
          <div className="text-xs font-bold uppercase tracking-wider text-[#7c4d2b]">Mộc Gia Commerce</div>
          <h1 className="mt-1 text-xl font-bold text-[#18181b]">Đăng nhập Cổng Quản trị</h1>
          <p className="mt-1 text-xs text-[#71717a]">
            Dành riêng cho nhân sự nội bộ (ADMIN, OPERATIONS, WAREHOUSE, CUSTOMER_SERVICE). Bắt buộc xác thực MFA.
          </p>
        </div>

        {error ? (
          <div role="alert" className="mb-4 rounded-md border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-900">
            {error}
          </div>
        ) : null}

        <form onSubmit={(e) => void handleSubmit(e)} noValidate>
          <FormField id="admin-email" label="Email nội bộ" required error={fieldErrors.email}>
            <input
              id="admin-email"
              type="email"
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ten.nhanvien@mocgia.vn"
              className="w-full rounded-md border border-[#e5e2dc] px-3 py-2 text-sm focus:border-[#7c4d2b] focus:outline-none"
            />
          </FormField>

          <FormField id="admin-password" label="Mật khẩu" required error={fieldErrors.password}>
            <div className="relative">
              <input
                id="admin-password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-md border border-[#e5e2dc] px-3 py-2 pr-16 text-sm focus:border-[#7c4d2b] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded px-2 py-1 text-xs font-medium text-[#71717a] hover:bg-stone-100"
              >
                {showPassword ? "Ẩn" : "Hiện"}
              </button>
            </div>
          </FormField>

          <button
            type="submit"
            disabled={busy}
            className="mt-2 w-full rounded-md bg-[#7c4d2b] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#633c20] disabled:opacity-60"
          >
            {busy ? "Đang xác thực..." : "Tiếp tục"}
          </button>
        </form>
      </div>
    </main>
  );
}
