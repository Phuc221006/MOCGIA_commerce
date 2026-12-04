"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useState } from "react";
import { FormField } from "@/components/admin/FormField";
import { useToast } from "@/components/admin/ToastProvider";
import { adminApi, AdminApiError, getChallengeToken } from "@/lib/admin-api";

export default function AdminMfaVerifyPage() {
  const router = useRouter();
  const { push } = useToast();
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const clean = code.replace(/\s+/g, "");
    if (!/^\d{6}$/.test(clean)) {
      setError("Vui lòng nhập đủ 6 chữ số từ ứng dụng Authenticator.");
      return;
    }
    const token = getChallengeToken();
    if (!token) {
      setError("Phiên xác thực MFA không tồn tại hoặc đã hết hạn. Vui lòng đăng nhập lại.");
      return;
    }
    setBusy(true);
    try {
      const res = await adminApi.mfaChallengeVerify(token, clean);
      if (!res.user.mfaVerified) {
        setError("Xác thực MFA chưa hoàn tất.");
        return;
      }
      push("Xác thực MFA thành công.", "success");
      router.push("/admin");
    } catch (err) {
      setError(err instanceof AdminApiError ? err.message : "Mã xác thực không hợp lệ.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-md rounded-xl border border-[#e5e2dc] bg-white p-7 shadow-sm">
        <div className="text-xs font-bold uppercase tracking-wider text-[#7c4d2b]">Xác thực hai bước</div>
        <h1 className="mt-1 text-xl font-bold text-[#18181b]">Nhập mã TOTP</h1>
        <p className="mt-1 text-xs text-[#71717a]">
          Mở ứng dụng Authenticator và nhập mã 6 chữ số để hoàn tất đăng nhập quản trị.
        </p>

        {error ? (
          <div role="alert" className="mt-4 rounded-md border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-900">
            {error}
          </div>
        ) : null}

        <form onSubmit={(e) => void handleSubmit(e)} className="mt-5" noValidate>
          <FormField id="totp-code" label="Mã xác thực 6 số" required>
            <input
              id="totp-code"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="000000"
              className="w-full rounded-md border border-[#e5e2dc] px-3 py-2 text-center font-mono text-base tracking-widest focus:border-[#7c4d2b] focus:outline-none"
            />
          </FormField>

          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-md bg-[#7c4d2b] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#633c20] disabled:opacity-60"
          >
            {busy ? "Đang xác minh..." : "Xác nhận"}
          </button>
        </form>

        <div className="mt-4 flex items-center justify-between text-xs">
          <Link href="/admin/mfa/recovery" className="font-medium text-[#7c4d2b] hover:underline">
            Dùng mã khôi phục
          </Link>
          <Link href="/admin/login" className="text-[#71717a] hover:underline">
            Đăng nhập lại
          </Link>
        </div>
      </div>
    </main>
  );
}
