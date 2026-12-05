import Link from "next/link";
import React from "react";

export default function AdminForbiddenPage() {
  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-md rounded-xl border border-[#e5e2dc] bg-white p-7 text-center shadow-sm">
        <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-red-50 text-lg font-bold text-red-700">
          403
        </div>
        <h1 className="text-lg font-bold text-[#18181b]">Không có quyền truy cập</h1>
        <p className="mt-2 text-sm text-[#71717a]">
          Tài khoản của bạn không được cấp quyền truy cập khu vực này của Cổng Quản trị Mộc Gia Commerce.
        </p>
        <div className="mt-5 flex justify-center gap-3">
          <Link
            href="/admin"
            className="rounded-md bg-[#7c4d2b] px-4 py-2 text-sm font-medium text-white hover:bg-[#633c20]"
          >
            Về Dashboard
          </Link>
          <Link
            href="/admin/login"
            className="rounded-md border border-[#e5e2dc] bg-white px-4 py-2 text-sm font-medium text-[#18181b] hover:bg-stone-50"
          >
            Đăng nhập lại
          </Link>
        </div>
      </div>
    </main>
  );
}
