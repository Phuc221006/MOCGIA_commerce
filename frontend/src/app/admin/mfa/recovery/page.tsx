"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useState } from "react";
import { FormField } from "@/components/admin/FormField";
import { useToast } from "@/components/admin/ToastProvider";
import { adminApi, AdminApiError, getChallengeToken } from "@/lib/admin-api";

export default function AdminMfaRecoveryPage() {
  const router = useRouter();
  const { push } = useToast();
  const [recoveryCode, setRecoveryCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const clean = recoveryCode.trim();
    if (!clean) {
      setError("Vui lòng nhập mã khôi phục.");
      return;
    }
    const token = getChallengeToken();
    if (!token) {
      setError("Phiên xác thực đã hết hạn. Vui lòng đăng nhập lại.");
      return;
    }
    setBusy(true);
    try {
      const res = await adminApi.mfaRecoveryVerify(token, clean);
      if (!res.user.mfaVerified) {
        setError("Xác thực khôi phục chưa hoàn tất.");
        return;
      }
      push("Xác thực bằng mã khôi phục thành công.", "success");
      router.push("/admin");
    } catch (err) {
      setError(err instanceof AdminApiError ? err.message : "Mã khôi phục không hợp lệ.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-md rounded-xl border border-[#e5e2dc] bg-white p-7 shadow-sm">
        <div className="text-xs font-bold uppercase tracking-wider text-[#7c4d2b]">Khôi phục truy cập MFA</div>
        <h1 className="mt-1 text-xl font-bold text-[#18181b]">Sử dụng mã khôi phục</h1>
        <p className="mt-1 text-xs text-[#71717a]">
          Mỗi mã khôi phục chỉ có hiệu lực sử dụng một lần duy nhất.
        </p>

        {error ? (
          <div role="alert" className="mt-4 rounded-md border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-900">
            {error}
          </div>
        ) : null}

        <form onSubmit={(e) => void handleSubmit(e)} className="mt-5" noValidate>
          <FormField id="recovery-code" label="Mã khôi phục" required>
            <input
              id="recovery-code"
              value={recoveryCode}
              onChange={(e) => setRecoveryCode(e.target.value)}
              placeholder="XXXX-XXXX"
              className="w-full rounded-md border border-[#e5e2dc] px-3 py-2 font-mono text-sm focus:border-[#7c4d2b] focus:outline-none"
            />
          </FormField>

          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-md bg-[#7c4d2b] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#633c20] disabled:opacity-60"
          >
            {busy ? "Đang kiểm tra..." : "Xác nhận mã khôi phục"}
          </button>
        </form>

        <div className="mt-4 text-xs">
          <Link href="/admin/mfa/verify" className="font-medium text-[#7c4d2b] hover:underline">
            ← Quay lại nhập mã TOTP
          </Link>
        </div>
      </div>
    </main>
  );
}
