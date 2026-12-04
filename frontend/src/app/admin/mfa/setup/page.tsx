"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";
import { FormField } from "@/components/admin/FormField";
import { LoadingState } from "@/components/admin/LoadingState";
import { useToast } from "@/components/admin/ToastProvider";
import { adminApi, AdminApiError, getPreAuthToken, type MfaEnrollmentResponse } from "@/lib/admin-api";

export default function AdminMfaSetupPage() {
  const router = useRouter();
  const { push } = useToast();
  const [enroll, setEnroll] = useState<MfaEnrollmentResponse | null>(null);
  const [code, setCode] = useState("");
  const [savedCodes, setSavedCodes] = useState(false);
  const [loading, setLoading] = useState(() => Boolean(getPreAuthToken()));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(() =>
    getPreAuthToken() ? null : "Không tìm thấy phiên thiết lập MFA. Vui lòng đăng nhập lại."
  );

  useEffect(() => {
    const token = getPreAuthToken();
    if (!token) return;
    let active = true;
    adminApi
      .mfaEnroll()
      .then((res) => {
        if (active) setEnroll(res);
      })
      .catch((err) => {
        if (active) setError(err instanceof AdminApiError ? err.message : "Không thể khởi tạo thiết lập MFA.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const clean = code.replace(/\s+/g, "");
    if (!/^\d{6}$/.test(clean)) {
      setError("Vui lòng nhập đủ 6 chữ số từ ứng dụng Authenticator.");
      return;
    }
    if (!savedCodes) {
      setError("Vui lòng xác nhận đã lưu mã khôi phục trước khi kích hoạt.");
      return;
    }
    setBusy(true);
    try {
      await adminApi.mfaVerifyCode(clean);
      push("Kích hoạt MFA và đăng nhập quản trị thành công.", "success");
      router.push("/admin");
    } catch (err) {
      setError(err instanceof AdminApiError ? err.message : "Xác minh mã MFA thất bại.");
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center p-4">
        <div className="w-full max-w-md">
          <LoadingState message="Đang khởi tạo thiết lập MFA..." />
        </div>
      </main>
    );
  }

  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-lg rounded-xl border border-[#e5e2dc] bg-white p-7 shadow-sm">
        <div className="text-xs font-bold uppercase tracking-wider text-[#7c4d2b]">Bảo mật hai bước (TOTP)</div>
        <h1 className="mt-1 text-xl font-bold text-[#18181b]">Thiết lập MFA bắt buộc</h1>

        {error ? (
          <div role="alert" className="mt-4 rounded-md border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-900">
            {error}
          </div>
        ) : null}

        {enroll ? (
          <div className="mt-4 space-y-4">
            <ol className="list-decimal space-y-1.5 pl-5 text-xs text-[#52525b]">
              <li>Mở ứng dụng Google Authenticator, Microsoft Authenticator hoặc 1Password.</li>
              <li>Thêm tài khoản bằng URI hoặc khóa bí mật một lần dưới đây.</li>
              <li>Lưu lại 8 mã khôi phục (chỉ hiển thị một lần duy nhất trước khi kích hoạt).</li>
              <li>Nhập mã 6 chữ số từ ứng dụng để hoàn tất kích hoạt MFA.</li>
            </ol>

            <div className="rounded-lg border border-[#e5e2dc] bg-[#fafaf9] p-4">
              <div className="text-xs font-semibold text-[#18181b]">Thông tin thiết lập TOTP</div>
              <p className="mt-2 break-all rounded border border-[#e5e2dc] bg-white p-2 font-mono text-[11px] text-[#52525b]">
                {enroll.otpauthUri}
              </p>
              <p className="mt-2 text-xs text-[#71717a]">
                Khóa bí mật: <code className="font-mono font-semibold text-[#18181b]">{enroll.secret}</code>
              </p>
            </div>

            <div className="rounded-md border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
              <b>Mã khôi phục một lần ({enroll.recoveryCodes.length} mã):</b> Các mã này không thể xem lại sau khi kích hoạt và không lưu trên trình duyệt.
              <div className="mt-2 grid grid-cols-2 gap-1.5 font-mono">
                {enroll.recoveryCodes.map((rc) => (
                  <div key={rc} className="rounded border border-amber-200 bg-white px-2 py-1 text-center text-[#18181b]">
                    {rc}
                  </div>
                ))}
              </div>
              <label className="mt-3 flex items-center gap-2 font-medium">
                <input type="checkbox" checked={savedCodes} onChange={(e) => setSavedCodes(e.target.checked)} />
                Tôi đã lưu lại bộ mã khôi phục ở nơi an toàn.
              </label>
            </div>

            <form onSubmit={(e) => void handleVerify(e)} noValidate>
              <FormField id="mfa-setup-code" label="Mã xác minh 6 chữ số" required>
                <input
                  id="mfa-setup-code"
                  inputMode="numeric"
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
                {busy ? "Đang xác minh..." : "Xác nhận & Kích hoạt MFA"}
              </button>
            </form>
          </div>
        ) : (
          <div className="mt-5">
            <Link href="/admin/login" className="text-sm font-medium text-[#7c4d2b] hover:underline">
              ← Quay lại trang Đăng nhập
            </Link>
          </div>
        )}
      </div>
    </main>
  );
}
