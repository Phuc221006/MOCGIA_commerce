"use client";

import React, { useState } from "react";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { EmptyState } from "@/components/admin/EmptyState";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { useToast } from "@/components/admin/ToastProvider";
import { adminProductApi, formatCatalogError, type AdminMedia, type AdminSku } from "@/lib/admin-product-api";

export function ProductMediaTab({
  productId,
  media,
  skus,
  canEdit,
  onReload,
}: {
  productId: string;
  media: AdminMedia[];
  skus: AdminSku[];
  canEdit: boolean;
  onReload: () => void;
}) {
  const { push } = useToast();
  const [alt, setAlt] = useState("");
  const [skuId, setSkuId] = useState("");
  const [progress, setProgress] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [removeTarget, setRemoveTarget] = useState<AdminMedia | null>(null);

  const sorted = [...media].sort((a, b) => a.displayOrder - b.displayOrder);

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setError(null);
    const file = files[0];
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    if (file.type.startsWith("image/") && file.type !== "image/svg+xml") {
      setPreviewUrl(URL.createObjectURL(file));
    } else {
      setPreviewUrl(null);
    }

    setBusy(true);
    setProgress(0);
    try {
      await adminProductApi.uploadMedia(productId, file, alt.trim() || file.name, skuId || null, setProgress);
      setAlt("");
      setSkuId("");
      push("Đã tải lên hình ảnh thành công.", "success");
      onReload();
    } catch (err) {
      setError(formatCatalogError(err, "Tải ảnh thất bại."));
    } finally {
      setBusy(false);
      setProgress(null);
    }
  };

  const setCover = async (item: AdminMedia) => {
    setBusy(true);
    try {
      await adminProductApi.setCoverMedia(item.id);
      push("Đã đặt làm ảnh đại diện.", "success");
      onReload();
    } catch (err) {
      push(formatCatalogError(err, "Không thể đặt ảnh đại diện."), "error");
    } finally {
      setBusy(false);
    }
  };

  const moveItem = async (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= sorted.length) return;
    const next = [...sorted];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    setBusy(true);
    try {
      await adminProductApi.reorderMediaList(
        productId,
        next.map((m) => m.id)
      );
      push("Đã cập nhật thứ tự ảnh.", "success");
      onReload();
    } catch (err) {
      push(formatCatalogError(err, "Không thể đổi thứ tự ảnh."), "error");
    } finally {
      setBusy(false);
    }
  };

  const confirmRemove = async () => {
    if (!removeTarget) return;
    setBusy(true);
    try {
      await adminProductApi.removeMedia(removeTarget.id);
      setRemoveTarget(null);
      push("Đã gỡ hình ảnh.", "success");
      onReload();
    } catch (err) {
      push(formatCatalogError(err, "Không thể gỡ hình ảnh."), "error");
    } finally {
      setBusy(false);
    }
  };

  const skuCodeById = new Map(skus.map((s) => [s.id, s.skuCode]));

  return (
    <div className="space-y-5">
      {canEdit ? (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            void handleFiles(e.dataTransfer.files);
          }}
          className={`rounded-lg border-2 border-dashed p-6 text-center transition-colors ${
            dragging ? "border-[#7c4d2b] bg-[#f5ede6]" : "border-[#d6d3cd] bg-white"
          }`}
        >
          <p className="text-sm font-medium text-[#18181b]">Kéo thả hình ảnh (JPG/PNG/WebP, tối đa 10 MiB) vào đây hoặc chọn tệp</p>
          <div className="mx-auto mt-3 grid max-w-xl grid-cols-1 gap-2 sm:grid-cols-2">
            <input
              id="media-alt"
              value={alt}
              onChange={(e) => setAlt(e.target.value)}
              placeholder="Alt text mô tả ảnh (SEO/Accessibility)"
              className="rounded-md border border-[#e5e2dc] px-3 py-1.5 text-xs"
            />
            <select id="media-sku" value={skuId} onChange={(e) => setSkuId(e.target.value)} className="rounded-md border border-[#e5e2dc] px-3 py-1.5 text-xs">
              <option value="">Ảnh chung toàn sản phẩm</option>
              {skus.map((s) => (
                <option key={s.id} value={s.id}>
                  Riêng cho SKU: {s.skuCode}
                </option>
              ))}
            </select>
          </div>
          <label className="mt-3 inline-block cursor-pointer rounded-md bg-[#7c4d2b] px-4 py-2 text-xs font-semibold text-white hover:bg-[#633c20]">
            Chọn tệp ảnh
            <input
              id="media-file-input"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              disabled={busy}
              className="hidden"
              onChange={(e) => void handleFiles(e.target.files)}
            />
          </label>
          {previewUrl ? (
            <div className="mt-3 flex justify-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={previewUrl} alt="Xem trước ảnh tải lên" className="h-24 w-20 rounded border border-[#e5e2dc] object-cover" />
            </div>
          ) : null}
          {progress !== null ? (
            <div className="mx-auto mt-3 max-w-xs">
              <div className="h-2 overflow-hidden rounded-full bg-stone-200">
                <div className="h-full bg-[#7c4d2b]" style={{ width: `${progress}%` }} />
              </div>
              <div className="mt-1 text-xs text-[#71717a]">Đang tải lên {progress}%</div>
            </div>
          ) : null}
          {error ? <p role="alert" className="mt-2 text-xs font-medium text-red-700">{error}</p> : null}
        </div>
      ) : null}

      {sorted.length === 0 ? (
        <EmptyState title="Chưa có hình ảnh" description="Sản phẩm cần ít nhất 1 ảnh đại diện để xuất bản." />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {sorted.map((item, idx) => (
            <div key={item.id} className="flex flex-col rounded-lg border border-[#e5e2dc] bg-white p-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={item.url} alt={item.alt || "Ảnh sản phẩm"} className="aspect-[4/5] w-full rounded bg-stone-100 object-cover" />
              <div className="mt-2 flex flex-wrap items-center justify-between gap-1">
                {idx === 0 ? <StatusBadge label="Ảnh đại diện" variant="green" /> : <span className="text-xs text-[#71717a]">Thứ tự #{idx + 1}</span>}
                {item.skuId ? <StatusBadge label={skuCodeById.get(item.skuId) ?? "SKU"} variant="blue" /> : null}
              </div>
              <p className="mt-1 truncate text-xs text-[#52525b]">{item.alt || "(Chưa có alt text)"}</p>
              {canEdit ? (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {idx !== 0 ? (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void setCover(item)}
                      className="rounded border border-[#7c4d2b] px-2 py-1 text-xs text-[#7c4d2b] hover:bg-[#f5ede6]"
                    >
                      Đặt ảnh bìa
                    </button>
                  ) : null}
                  <button
                    type="button"
                    disabled={busy || idx === 0}
                    onClick={() => void moveItem(idx, -1)}
                    className="rounded border border-[#e5e2dc] px-2 py-1 text-xs disabled:opacity-40"
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    disabled={busy || idx === sorted.length - 1}
                    onClick={() => void moveItem(idx, 1)}
                    className="rounded border border-[#e5e2dc] px-2 py-1 text-xs disabled:opacity-40"
                  >
                    ↓
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => setRemoveTarget(item)}
                    className="ml-auto rounded border border-red-200 px-2 py-1 text-xs text-red-700 hover:bg-red-50"
                  >
                    Gỡ
                  </button>
                </div>
              ) : null}
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(removeTarget)}
        title="Gỡ hình ảnh"
        message="Bạn có chắc muốn gỡ hình ảnh này khỏi sản phẩm?"
        onConfirm={() => void confirmRemove()}
        onCancel={() => setRemoveTarget(null)}
        busy={busy}
      />
    </div>
  );
}
