"use client";

import React, { useState } from "react";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { useToast } from "@/components/admin/ToastProvider";
import { AdminApiError } from "@/lib/admin-api";
import { adminProductApi, type ProductStatus, type PublishReadinessResponse } from "@/lib/admin-product-api";

export function ProductPublishTab({
  productId,
  status,
  readiness,
  canPublish,
  onJumpTab,
  onReload,
}: {
  productId: string;
  status: ProductStatus;
  readiness: PublishReadinessResponse | null;
  canPublish: boolean;
  onJumpTab: (tab: "general" | "skus" | "media" | "pricing") => void;
  onReload: () => void;
}) {
  const { push } = useToast();
  const [confirmAction, setConfirmAction] = useState<"publish" | "archive" | null>(null);
  const [busy, setBusy] = useState(false);

  const runAction = async () => {
    if (!confirmAction) return;
    setBusy(true);
    try {
      if (confirmAction === "publish") {
        await adminProductApi.publishProduct(productId);
        push("Đã xuất bản sản phẩm lên Storefront.", "success");
      } else {
        await adminProductApi.archiveProduct(productId);
        push("Đã lưu trữ (ngừng kinh doanh) sản phẩm.", "success");
      }
      setConfirmAction(null);
      onReload();
    } catch (err) {
      push(err instanceof AdminApiError ? err.message : "Thao tác thất bại.", "error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4 rounded-lg border border-[#e5e2dc] bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-[#18181b]">Kiểm tra điều kiện xuất bản (Publish Readiness)</h3>
          <p className="text-xs text-[#71717a]">Kết quả kiểm tra được tính trực tiếp từ backend.</p>
        </div>
        <StatusBadge
          label={readiness?.ready ? "Đủ điều kiện xuất bản" : "Chưa đủ điều kiện"}
          variant={readiness?.ready ? "green" : "amber"}
        />
      </div>

      {readiness ? (
        <ul className="divide-y divide-[#e5e2dc] rounded-md border border-[#e5e2dc]">
          {readiness.checks.map((c) => (
            <li key={c.code} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-sm">
              <div>
                <span className="mr-2">{c.passed ? "✅" : "❌"}</span>
                <span className="font-medium text-[#18181b]">{c.label}</span>
                {c.message ? <p className="ml-6 text-xs text-[#71717a]">{c.message}</p> : null}
              </div>
              {!c.passed ? (
                <button
                  type="button"
                  onClick={() => onJumpTab(c.targetTab)}
                  className="rounded border border-[#e5e2dc] px-3 py-1 text-xs font-medium text-[#7c4d2b] hover:bg-[#f5ede6]"
                >
                  Đi tới mục cần sửa →
                </button>
              ) : null}
            </li>
          ))}
        </ul>
      ) : null}

      {canPublish ? (
        <div className="flex flex-wrap justify-end gap-3 pt-2">
          {status !== "ARCHIVED" ? (
            <button
              type="button"
              onClick={() => setConfirmAction("archive")}
              className="rounded-md border border-red-200 px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-50"
            >
              Lưu trữ sản phẩm
            </button>
          ) : null}
          {status !== "PUBLISHED" ? (
            <button
              type="button"
              disabled={!readiness?.ready}
              onClick={() => setConfirmAction("publish")}
              className="rounded-md bg-[#7c4d2b] px-5 py-2 text-sm font-semibold text-white hover:bg-[#633c20] disabled:opacity-50"
            >
              Xuất bản sản phẩm
            </button>
          ) : null}
        </div>
      ) : null}

      <ConfirmDialog
        open={Boolean(confirmAction)}
        title={confirmAction === "publish" ? "Xuất bản sản phẩm" : "Lưu trữ sản phẩm"}
        message={
          confirmAction === "publish"
            ? "Sản phẩm sẽ hiển thị công khai trên Storefront ngay sau khi xuất bản."
            : "Sản phẩm sẽ ẩn khỏi Storefront nhưng toàn bộ lịch sử đơn hàng cũ được giữ nguyên."
        }
        onConfirm={() => void runAction()}
        onCancel={() => setConfirmAction(null)}
        busy={busy}
      />
    </div>
  );
}
