"use client";

import React, { useState } from "react";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { EmptyState } from "@/components/admin/EmptyState";
import { FormField } from "@/components/admin/FormField";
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
  const [url, setUrl] = useState("");
  const [alt, setAlt] = useState("");
  const [width, setWidth] = useState("1200");
  const [height, setHeight] = useState("1500");
  const [skuId, setSkuId] = useState("");
  const [busy, setBusy] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [removeTarget, setRemoveTarget] = useState<AdminMedia | null>(null);

  const sorted = [...media].sort((a, b) => a.displayOrder - b.displayOrder);

  const handleAddMedia = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!url.trim()) {
      setError("Vui lòng nhập URL hình ảnh HTTPS từ hệ thống lưu trữ.");
      return;
    }
    setBusy(true);
    try {
      await adminProductApi.addMedia(productId, {
        url: url.trim(),
        alt: alt.trim(),
        width: Math.max(1, Number(width) || 1200),
        height: Math.max(1, Number(height) || 1500),
        displayOrder: sorted.length,
        skuId: skuId || null,
      });
      setUrl("");
      setAlt("");
      setSkuId("");
      push("Đã thêm hình ảnh sản phẩm.", "success");
      onReload();
    } catch (err) {
      setError(formatCatalogError(err, "Không thể thêm hình ảnh."));
    } finally {
      setBusy(false);
    }
  };

  const handleLocalPreview = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const file = files[0];
    if (!file.type.startsWith("image/") || file.type === "image/svg+xml") {
      setError("Chỉ hỗ trợ xem trước tệp ảnh raster (WebP/PNG/JPG), không hỗ trợ SVG/HTML.");
      return;
    }
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(URL.createObjectURL(file));
    setError(
      "Backend hiện tại tiếp nhận ảnh qua URL HTTPS đã quản lý (POST /products/{id}/media); chưa bật endpoint multipart upload trực tiếp."
    );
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
    const item = sorted[index];
    setBusy(true);
    try {
      await adminProductApi.reorderMedia(item.id, target);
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
        <form onSubmit={handleAddMedia} className="space-y-4 rounded-lg border border-[#e5e2dc] bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-base font-bold text-[#18181b]">Thêm hình ảnh sản phẩm (Managed HTTPS)</h3>
            <span className="text-xs text-[#71717a]">Không chấp nhận HTTP thường, SVG hoặc HTML</span>
          </div>

          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              handleLocalPreview(e.dataTransfer.files);
            }}
            className={`rounded-lg border-2 border-dashed p-4 text-center transition-colors ${
              dragging ? "border-[#7c4d2b] bg-[#f5ede6]" : "border-[#d6d3cd] bg-[#faf8f5]"
            }`}
          >
            <p className="text-xs font-medium text-[#18181b]">Kéo thả ảnh (WebP/PNG/JPG) để xem trước cục bộ, hoặc chọn tệp</p>
            <label className="mt-2 inline-block cursor-pointer rounded-md border border-[#e5e2dc] bg-white px-3 py-1.5 text-xs font-semibold text-[#18181b] hover:bg-stone-50">
              Chọn tệp xem trước
              <input type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={(e) => handleLocalPreview(e.target.files)} />
            </label>
            {previewUrl ? (
              <div className="mt-3 flex justify-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={previewUrl} alt="Preview" className="h-24 w-20 rounded border border-[#e5e2dc] object-cover" />
              </div>
            ) : null}
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <FormField id="media-url" label="URL ảnh HTTPS" required>
              <input
                id="media-url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://cdn.mocgia.vn/products/ban-an-soi-01.webp"
                className="w-full rounded-md border border-[#e5e2dc] px-3 py-2 text-sm"
              />
            </FormField>
            <FormField id="media-alt" label="Alt text (SEO / Accessibility)">
              <input
                id="media-alt"
                value={alt}
                onChange={(e) => setAlt(e.target.value)}
                placeholder="Bàn ăn gỗ sồi Mộc Gia góc chính diện"
                className="w-full rounded-md border border-[#e5e2dc] px-3 py-2 text-sm"
              />
            </FormField>
            <FormField id="media-width" label="Chiều rộng (px)">
              <input id="media-width" type="number" value={width} onChange={(e) => setWidth(e.target.value)} className="w-full rounded-md border border-[#e5e2dc] px-3 py-2 text-sm" />
            </FormField>
            <FormField id="media-height" label="Chiều cao (px)">
              <input id="media-height" type="number" value={height} onChange={(e) => setHeight(e.target.value)} className="w-full rounded-md border border-[#e5e2dc] px-3 py-2 text-sm" />
            </FormField>
            <FormField id="media-sku" label="Gắn theo SKU (tùy chọn)">
              <select id="media-sku" value={skuId} onChange={(e) => setSkuId(e.target.value)} className="w-full rounded-md border border-[#e5e2dc] bg-white px-3 py-2 text-sm">
                <option value="">Ảnh chung toàn sản phẩm</option>
                {skus.map((s) => (
                  <option key={s.id} value={s.id}>
                    Riêng cho SKU: {s.skuCode}
                  </option>
                ))}
              </select>
            </FormField>
          </div>

          {error ? <p role="alert" className="rounded bg-red-50 p-2.5 text-xs font-medium text-red-700">{error}</p> : null}

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={busy}
              className="rounded-md bg-[#7c4d2b] px-4 py-2 text-sm font-semibold text-white hover:bg-[#633c20] disabled:opacity-60"
            >
              {busy ? "Đang lưu..." : "Thêm hình ảnh"}
            </button>
          </div>
        </form>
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
