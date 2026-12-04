"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";
import { FormField } from "@/components/admin/FormField";
import { LoadingState } from "@/components/admin/LoadingState";
import { useToast } from "@/components/admin/ToastProvider";
import { adminApi, AdminApiError, getChallengeToken, type MfaSetupPayload } from "@/lib/admin-api";

export default function AdminMfaSetupPage() {
  const router = useRouter();
  const { push } = useToast();
  const [setup, setSetup] = useState<MfaSetupPayload | null>(null);
  const [recoveryCodes, setRecoveryCodes] = useState<string[] | null>(null);
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(() => Boolean(getChallengeToken()));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(() =>
    getChallengeToken() ? null : "Không tìm thấy phiên thiết lập MFA. Vui lòng đăng nhập lại."
  );

  useEffect(() => {
    const token = getChallengeToken();
    if (!token) return;
    let active = true;
    adminApi
      .mfaSetupInit(token)
      .then((res) => {
        if (active) setSetup(res);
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
    const token = getChallengeToken();
    if (!token) {
      setError("Phiên thiết lập MFA đã hết hạn. Vui lòng đăng nhập lại.");
      return;
    }
    setBusy(true);
    try {
      const res = await adminApi.mfaSetupVerify(token, clean);
      setRecoveryCodes(res.recoveryCodes);
      push("Kích hoạt MFA thành công. Hãy lưu mã khôi phục ngay.", "success");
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

        {recoveryCodes ? (
          <div className="mt-5 space-y-4">
            <div className="rounded-md border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
              <b>Quan trọng:</b> Các mã khôi phục dưới đây chỉ hiển thị <b>một lần duy nhất</b> và không được lưu trên trình duyệt. Hãy lưu ở nơi an toàn trước khi tiếp tục.
            </div>
            <div className="grid grid-cols-2 gap-2 rounded-md border border-[#e5e2dc] bg-[#fafaf9] p-3 font-mono text-xs">
              {recoveryCodes.map((rc) => (
                <div key={rc} className="rounded bg-white px-2.5 py-1.5 text-center border border-[#e5e2dc]">
                  {rc}
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={() => router.push("/admin")}
              className="w-full rounded-md bg-[#7c4d2b] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#633c20]"
            >
              Tôi đã lưu mã khôi phục — Vào Cổng Quản trị
            </button>
          </div>
        ) : setup ? (
          <div className="mt-4 space-y-4">
            <ol className="list-decimal space-y-1.5 pl-5 text-xs text-[#52525b]">
              <li>Mở ứng dụng Google Authenticator, Microsoft Authenticator hoặc 1Password.</li>
              <li>Quét mã QR hoặc nhập thông số tài khoản bên dưới.</li>
              <li>Nhập mã 6 chữ số hiển thị trên ứng dụng để hoàn tất kích hoạt.</li>
            </ol>

            <div className="rounded-lg border border-[#e5e2dc] bg-[#fafaf9] p-4 text-center">
              <div className="text-xs font-semibold text-[#18181b]">{setup.issuer} — {setup.accountName}</div>
              <p className="mt-2 break-all rounded bg-white p-2 font-mono text-[11px] text-[#52525b] border border-[#e5e2dc]">
                {setup.otpauthUri}
              </p>
              {setup.secretMasked ? (
                <p className="mt-2 text-xs text-[#71717a]">Khóa bí mật: <code>{setup.secretMasked}</code></p>
              ) : null}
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
