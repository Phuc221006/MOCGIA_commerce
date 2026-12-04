"use client";

import React, { useState } from "react";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { EmptyState } from "@/components/admin/EmptyState";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { useToast } from "@/components/admin/ToastProvider";
import { AdminApiError } from "@/lib/admin-api";
import { adminProductApi, type AdminMedia, type AdminSku } from "@/lib/admin-product-api";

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
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [removeTarget, setRemoveTarget] = useState<AdminMedia | null>(null);
  const [busy, setBusy] = useState(false);

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setError(null);
    for (const file of Array.from(files)) {
      if (!file.type.startsWith("image/")) {
        setError("Chỉ hỗ trợ tải lên tệp hình ảnh hợp lệ.");
        continue;
      }
      setProgress(0);
      try {
        await adminProductApi.uploadMedia(
          productId,
          file,
          alt.trim() || file.name.replace(/\.[^.]+$/, ""),
          skuId || null,
          (pct) => setProgress(pct)
        );
        push(`Đã tải lên ảnh ${file.name}.`, "success");
      } catch (err) {
        setError(err instanceof AdminApiError ? err.message : "Tải ảnh lên thất bại.");
      } finally {
        setProgress(null);
      }
    }
    onReload();
  };

  const setAsCover = async (item: AdminMedia) => {
    const others = media.filter((m) => m.id !== item.id).map((m) => m.id);
    try {
      await adminProductApi.reorderMedia(productId, [item.id, ...others]);
      push("Đã đặt làm ảnh đại diện.", "success");
      onReload();
    } catch (err) {
      push(err instanceof AdminApiError ? err.message : "Không thể cập nhật thứ tự ảnh.", "error");
    }
  };

  const move = async (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= media.length) return;
    const copy = [...media];
    const [picked] = copy.splice(idx, 1);
    copy.splice(target, 0, picked);
    try {
      await adminProductApi.reorderMedia(productId, copy.map((m) => m.id));
      onReload();
    } catch (err) {
      push(err instanceof AdminApiError ? err.message : "Không thể sắp xếp ảnh.", "error");
    }
  };

  const confirmRemove = async () => {
    if (!removeTarget) return;
    setBusy(true);
    try {
      await adminProductApi.removeMedia(removeTarget.id);
      push("Đã gỡ liên kết hình ảnh.", "success");
      setRemoveTarget(null);
      onReload();
    } catch (err) {
      push(err instanceof AdminApiError ? err.message : "Không thể gỡ hình ảnh.", "error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      {canEdit ? (
        <div
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => { e.preventDefault(); setDragging(false); void handleFiles(e.dataTransfer.files); }}
          className={`rounded-lg border-2 border-dashed p-6 text-center transition-colors ${
            dragging ? "border-[#7c4d2b] bg-[#f5ede6]" : "border-[#d6d3cd] bg-white"
          }`}
        >
          <p className="text-sm font-medium text-[#18181b]">Kéo thả hình ảnh (4:5 WebP/PNG/JPG) vào đây hoặc chọn tệp</p>
          <div className="mx-auto mt-3 grid max-w-xl grid-cols-1 gap-2 sm:grid-cols-2">
            <input
              value={alt}
              onChange={(e) => setAlt(e.target.value)}
              placeholder="Alt text mô tả ảnh (SEO/Accessibility)"
              className="rounded-md border border-[#e5e2dc] px-3 py-1.5 text-xs"
            />
            <select value={skuId} onChange={(e) => setSkuId(e.target.value)} className="rounded-md border border-[#e5e2dc] px-3 py-1.5 text-xs">
              <option value="">Ảnh chung toàn sản phẩm</option>
              {skus.map((s) => (
                <option key={s.id} value={s.id}>Riêng cho SKU: {s.skuCode}</option>
              ))}
            </select>
          </div>
          <label className="mt-3 inline-block cursor-pointer rounded-md bg-[#7c4d2b] px-4 py-2 text-xs font-semibold text-white hover:bg-[#633c20]">
            Chọn tệp ảnh
            <input type="file" multiple accept="image/*" className="hidden" onChange={(e) => void handleFiles(e.target.files)} />
          </label>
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

      {media.length === 0 ? (
        <EmptyState title="Chưa có hình ảnh" description="Sản phẩm cần ít nhất 1 ảnh đại diện để xuất bản." />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {media.map((m, idx) => (
            <div key={m.id} className="rounded-lg border border-[#e5e2dc] bg-white p-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={m.url} alt={m.alt} className="aspect-[4/5] w-full rounded object-cover bg-stone-100" />
              <div className="mt-2 flex items-center justify-between">
                {idx === 0 && !m.skuId ? <StatusBadge label="Ảnh đại diện" variant="green" /> : <span className="text-xs text-[#71717a]">Thứ tự #{m.displayOrder}</span>}
                {m.skuId ? <StatusBadge label="Ảnh SKU" variant="blue" /> : null}
              </div>
              <p className="mt-1 truncate text-xs text-[#52525b]" title={m.alt}>{m.alt}</p>
              {canEdit ? (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {idx !== 0 ? (
                    <button type="button" onClick={() => void setAsCover(m)} className="rounded border border-[#e5e2dc] px-2 py-1 text-[11px] hover:bg-stone-50">
                      Đặt làm chính
                    </button>
                  ) : null}
                  <button type="button" disabled={idx === 0} onClick={() => void move(idx, -1)} className="rounded border border-[#e5e2dc] px-2 py-1 text-[11px] disabled:opacity-40">↑</button>
                  <button type="button" disabled={idx === media.length - 1} onClick={() => void move(idx, 1)} className="rounded border border-[#e5e2dc] px-2 py-1 text-[11px] disabled:opacity-40">↓</button>
                  <button type="button" onClick={() => setRemoveTarget(m)} className="rounded border border-red-200 px-2 py-1 text-[11px] text-red-700 hover:bg-red-50">Gỡ</button>
                </div>
              ) : null}
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(removeTarget)}
        title="Gỡ liên kết hình ảnh"
        message="Xác nhận gỡ hình ảnh này khỏi sản phẩm?"
        onConfirm={() => void confirmRemove()}
        onCancel={() => setRemoveTarget(null)}
        busy={busy}
      />
    </div>
  );
}
