"use client";

import React, { useState } from "react";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { useToast } from "@/components/admin/ToastProvider";
import { adminProductApi, formatCatalogError, type ProductStatus, type PublishReadinessResponse } from "@/lib/admin-product-api";

const CHECK_META: Record<string, { label: string; tab: "general" | "skus" | "media" | "pricing" }> = {
  CATEGORY: { label: "Danh mục đang ở trạng thái ACTIVE", tab: "general" },
  SKU: { label: "Có ít nhất 1 SKU đang hoạt động (ACTIVE)", tab: "skus" },
  PRICE_AND_INVENTORY: { label: "SKU ACTIVE có giá VND hiệu lực và tồn kho khả dụng tại kho bán công khai", tab: "pricing" },
  MEDIA: { label: "Có ít nhất 1 hình ảnh sản phẩm", tab: "media" },
};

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
  const [serverError, setServerError] = useState<string | null>(null);

  const runAction = async () => {
    if (!confirmAction) return;
    setBusy(true);
    setServerError(null);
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
      const msg = formatCatalogError(err, "Thao tác thất bại.");
      setServerError(msg);
      push(msg, "error");
      setConfirmAction(null);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4 rounded-lg border border-[#e5e2dc] bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-[#18181b]">Kiểm tra điều kiện xuất bản (Publish Readiness)</h3>
          <p className="text-xs text-[#71717a]">Kết quả kiểm tra được tính trực tiếp từ backend (`GET /products/{productId}/publish-readiness`).</p>
        </div>
        <StatusBadge
          label={readiness?.ready ? "Đủ điều kiện xuất bản" : "Chưa đủ điều kiện"}
          variant={readiness?.ready ? "green" : "amber"}
        />
      </div>

      {serverError ? (
        <div role="alert" className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-800">
          {serverError}
        </div>
      ) : null}

      {readiness ? (
        <ul className="divide-y divide-[#e5e2dc] rounded-md border border-[#e5e2dc]">
          {readiness.checks.map((c) => {
            const meta = CHECK_META[c.code] ?? { label: c.code, tab: "general" as const };
            return (
              <li key={c.code} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-sm">
                <div className="flex items-center gap-2.5">
                  <span className={c.passed ? "text-emerald-700" : "text-amber-700"}>{c.passed ? "☑" : "☐"}</span>
                  <div className="font-medium text-[#18181b]">{meta.label}</div>
                </div>
                {!c.passed ? (
                  <button
                    type="button"
                    onClick={() => onJumpTab(meta.tab)}
                    className="rounded border border-[#7c4d2b] px-2.5 py-1 text-xs font-medium text-[#7c4d2b] hover:bg-[#f5ede6]"
                  >
                    Bổ sung ngay
                  </button>
                ) : null}
              </li>
            );
          })}
        </ul>
      ) : null}

      {canPublish ? (
        <div className="flex flex-wrap justify-end gap-3 pt-2">
          {status !== "ARCHIVED" ? (
            <button
              type="button"
              onClick={() => setConfirmAction("archive")}
              className="rounded-md border border-red-200 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-50"
            >
              Lưu trữ sản phẩm
            </button>
          ) : null}
          {status === "DRAFT" ? (
            <button
              type="button"
              onClick={() => setConfirmAction("publish")}
              className="rounded-md bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800"
            >
              Xuất bản sản phẩm
            </button>
          ) : null}
        </div>
      ) : null}

      <ConfirmDialog
        open={Boolean(confirmAction)}
        title={confirmAction === "publish" ? "Xác nhận xuất bản" : "Xác nhận lưu trữ"}
        message={
          confirmAction === "publish"
            ? "Sản phẩm sẽ hiển thị công khai trên Storefront."
            : "Sản phẩm sẽ bị ẩn khỏi Storefront nhưng vẫn giữ nguyên lịch sử đơn hàng cũ."
        }
        onConfirm={() => void runAction()}
        onCancel={() => setConfirmAction(null)}
        busy={busy}
      />
    </div>
  );
}
