"use client";

import React, { useState } from "react";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { useToast } from "@/components/admin/ToastProvider";
import {
  adminProductApi,
  formatCatalogError,
  type AdminCategory,
  type AdminMedia,
  type AdminPriceEntry,
  type AdminProductDetail,
  type AdminSku,
  type PublishChecklistItem,
} from "@/lib/admin-product-api";

export function ProductPublishTab({
  product,
  categories,
  skus,
  media,
  prices,
  canPublish,
  onJumpTab,
  onReload,
}: {
  product: AdminProductDetail;
  categories: AdminCategory[];
  skus: AdminSku[];
  media: AdminMedia[];
  prices: AdminPriceEntry[];
  canPublish: boolean;
  onJumpTab: (tab: "general" | "skus" | "media" | "pricing") => void;
  onReload: () => void;
}) {
  const { push } = useToast();
  const [confirmAction, setConfirmAction] = useState<"publish" | "archive" | null>(null);
  const [busy, setBusy] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const category = categories.find((c) => c.id === product.categoryId);
  const activeSkus = skus.filter((s) => s.status === "ACTIVE");
  const activePrice = prices.some((p) => p.status === "ACTIVE" && activeSkus.some((s) => s.id === p.skuId));

  const checks: PublishChecklistItem[] = [
    {
      code: "ACTIVE_CATEGORY",
      label: "Danh mục đang ở trạng thái ACTIVE",
      passed: category?.status === "ACTIVE",
      message: category ? `${category.name} (${category.status})` : "Chưa có danh mục hợp lệ",
      targetTab: "general",
    },
    {
      code: "ACTIVE_SKU",
      label: "Có ít nhất 1 SKU đang hoạt động (ACTIVE)",
      passed: activeSkus.length > 0,
      message: `${activeSkus.length} SKU ACTIVE`,
      targetTab: "skus",
    },
    {
      code: "PRODUCT_MEDIA",
      label: "Có ít nhất 1 hình ảnh sản phẩm",
      passed: media.length > 0,
      message: `${media.length} hình ảnh`,
      targetTab: "media",
    },
    {
      code: "VALID_PRICE",
      label: "SKU ACTIVE có mức giá đang hiệu lực (> 0 VND)",
      passed: activePrice,
      message: activePrice ? "Đã có giá hiệu lực" : "Chưa có giá ACTIVE (backend còn kiểm tra tồn kho khả dụng khi publish)",
      targetTab: "pricing",
    },
  ];

  const allLocalReady = checks.every((c) => c.passed);

  const runAction = async () => {
    if (!confirmAction) return;
    setBusy(true);
    setServerError(null);
    try {
      if (confirmAction === "publish") {
        await adminProductApi.publishProduct(product.id);
        push("Đã xuất bản sản phẩm lên Storefront.", "success");
      } else {
        await adminProductApi.archiveProduct(product.id);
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
          <p className="text-xs text-[#71717a]">Backend sẽ kiểm tra đầy đủ danh mục ACTIVE, SKU ACTIVE, giá hiệu lực, tồn kho bán được và hình ảnh khi nhấn Xuất bản.</p>
        </div>
        <StatusBadge
          label={allLocalReady ? "Đủ điều kiện cơ bản" : "Chưa đủ điều kiện"}
          variant={allLocalReady ? "green" : "amber"}
        />
      </div>

      {serverError ? (
        <div role="alert" className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-800">
          {serverError}
        </div>
      ) : null}

      <ul className="divide-y divide-[#e5e2dc] rounded-md border border-[#e5e2dc]">
        {checks.map((c) => (
          <li key={c.code} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-sm">
            <div className="flex items-center gap-2.5">
              <span className={c.passed ? "text-emerald-700" : "text-amber-700"}>{c.passed ? "☑" : "☐"}</span>
              <div>
                <div className="font-medium text-[#18181b]">{c.label}</div>
                {c.message ? <div className="text-xs text-[#71717a]">{c.message}</div> : null}
              </div>
            </div>
            {!c.passed ? (
              <button
                type="button"
                onClick={() => onJumpTab(c.targetTab)}
                className="rounded border border-[#7c4d2b] px-2.5 py-1 text-xs font-medium text-[#7c4d2b] hover:bg-[#f5ede6]"
              >
                Bổ sung ngay
              </button>
            ) : null}
          </li>
        ))}
      </ul>

      {canPublish ? (
        <div className="flex flex-wrap justify-end gap-3 pt-2">
          {product.status !== "ARCHIVED" ? (
            <button
              type="button"
              onClick={() => setConfirmAction("archive")}
              className="rounded-md border border-red-200 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-50"
            >
              Lưu trữ sản phẩm
            </button>
          ) : null}
          {product.status === "DRAFT" ? (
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
            ? "Sản phẩm sẽ hiển thị công khai trên Storefront sau khi backend xác nhận đủ điều kiện."
            : "Sản phẩm sẽ bị ẩn khỏi Storefront nhưng vẫn giữ nguyên lịch sử đơn hàng cũ."
        }
        onConfirm={() => void runAction()}
        onCancel={() => setConfirmAction(null)}
        busy={busy}
      />
    </div>
  );
}
