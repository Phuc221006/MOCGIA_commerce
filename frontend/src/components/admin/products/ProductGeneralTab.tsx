"use client";

import React, { useEffect, useState } from "react";
import { FormField } from "@/components/admin/FormField";
import { useToast } from "@/components/admin/ToastProvider";
import { AdminApiError } from "@/lib/admin-api";
import {
  adminProductApi,
  type AdminAttributeOption,
  type AdminCategory,
  type AdminProductDetail,
} from "@/lib/admin-product-api";

export function ProductGeneralTab({
  product,
  categories,
  attributes,
  canEdit,
  onSaved,
}: {
  product: AdminProductDetail | null;
  categories: AdminCategory[];
  attributes: AdminAttributeOption[];
  canEdit: boolean;
  onSaved: (saved: AdminProductDetail) => void;
}) {
  const { push } = useToast();
  const [name, setName] = useState(product?.name ?? "");
  const [slug, setSlug] = useState(product?.slug ?? "");
  const [categoryId, setCategoryId] = useState(product?.categoryId ?? "");
  const [description, setDescription] = useState(product?.description ?? "");
  const [roomIds, setRoomIds] = useState((product?.roomIds ?? []).join(", "));
  const [styleIds, setStyleIds] = useState((product?.styleIds ?? []).join(", "));
  const [warranty, setWarranty] = useState(product?.warranty ?? "");
  const [careText, setCareText] = useState((product?.careInstructions ?? []).join("\n"));
  const [reqAttrs, setReqAttrs] = useState<string[]>(product?.requiredAttributeIds ?? []);
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!dirty) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [dirty]);

  const toggleAttr = (id: string) => {
    setDirty(true);
    setReqAttrs((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!name.trim() || !slug.trim() || !categoryId) {
      setError("Vui lòng nhập đầy đủ Tên sản phẩm, Slug và Danh mục.");
      return;
    }
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug.trim())) {
      setError("Slug chỉ được chứa chữ thường, số và dấu gạch ngang.");
      return;
    }

    setBusy(true);
    try {
      const payload = {
        name: name.trim(),
        slug: slug.trim(),
        categoryId,
        description: description.trim(),
        roomIds: roomIds.split(",").map((s) => s.trim()).filter(Boolean),
        styleIds: styleIds.split(",").map((s) => s.trim()).filter(Boolean),
        warranty: warranty.trim() || null,
        careInstructions: careText.split("\n").map((s) => s.trim()).filter(Boolean),
        requiredAttributeIds: reqAttrs,
      };
      const saved = product
        ? await adminProductApi.updateProduct(product.id, { ...payload, version: product.version })
        : await adminProductApi.createProduct(payload);
      setDirty(false);
      push(product ? "Đã cập nhật thông tin sản phẩm." : "Đã tạo sản phẩm nháp (DRAFT).", "success");
      onSaved(saved);
    } catch (err) {
      if (err instanceof AdminApiError && err.status === 409) {
        setError("Xung đột dữ liệu (slug đã tồn tại hoặc phiên bản sản phẩm đã thay đổi). Vui lòng tải lại.");
      } else {
        setError(err instanceof AdminApiError ? err.message : "Không thể lưu thông tin sản phẩm.");
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={(e) => void handleSubmit(e)} className="rounded-lg border border-[#e5e2dc] bg-white p-5">
      {dirty ? (
        <div className="mb-4 rounded-md border border-amber-200 bg-amber-50 px-3.5 py-2 text-xs text-amber-900">
          Bạn có thay đổi chưa được lưu.
        </div>
      ) : null}
      {error ? (
        <div role="alert" className="mb-4 rounded-md border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-900">
          {error}
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <FormField id="prod-name" label="Tên sản phẩm" required>
          <input
            id="prod-name"
            disabled={!canEdit}
            value={name}
            onChange={(e) => { setName(e.target.value); setDirty(true); }}
            className="w-full rounded-md border border-[#e5e2dc] px-3 py-2 text-sm disabled:bg-stone-50"
          />
        </FormField>

        <FormField id="prod-slug" label="Slug đường dẫn" required hint="Chỉ dùng chữ thường, số và dấu gạch ngang.">
          <input
            id="prod-slug"
            disabled={!canEdit}
            value={slug}
            onChange={(e) => { setSlug(e.target.value); setDirty(true); }}
            className="w-full rounded-md border border-[#e5e2dc] px-3 py-2 font-mono text-sm disabled:bg-stone-50"
          />
        </FormField>

        <FormField id="prod-cat" label="Danh mục" required>
          <select
            id="prod-cat"
            disabled={!canEdit}
            value={categoryId}
            onChange={(e) => { setCategoryId(e.target.value); setDirty(true); }}
            className="w-full rounded-md border border-[#e5e2dc] px-3 py-2 text-sm disabled:bg-stone-50"
          >
            <option value="">-- Chọn danh mục --</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name} ({c.status})</option>
            ))}
          </select>
        </FormField>

        <FormField id="prod-warranty" label="Chính sách bảo hành">
          <input
            id="prod-warranty"
            disabled={!canEdit}
            value={warranty}
            onChange={(e) => { setWarranty(e.target.value); setDirty(true); }}
            placeholder="Ví dụ: Bảo hành kết cấu gỗ 24 tháng"
            className="w-full rounded-md border border-[#e5e2dc] px-3 py-2 text-sm disabled:bg-stone-50"
          />
        </FormField>

        <FormField id="prod-rooms" label="Không gian (Room IDs, cách nhau dấu phẩy)">
          <input
            id="prod-rooms"
            disabled={!canEdit}
            value={roomIds}
            onChange={(e) => { setRoomIds(e.target.value); setDirty(true); }}
            placeholder="living-room, dining-room"
            className="w-full rounded-md border border-[#e5e2dc] px-3 py-2 text-sm disabled:bg-stone-50"
          />
        </FormField>

        <FormField id="prod-styles" label="Phong cách (Style IDs, cách nhau dấu phẩy)">
          <input
            id="prod-styles"
            disabled={!canEdit}
            value={styleIds}
            onChange={(e) => { setStyleIds(e.target.value); setDirty(true); }}
            placeholder="indochine, modern-wood"
            className="w-full rounded-md border border-[#e5e2dc] px-3 py-2 text-sm disabled:bg-stone-50"
          />
        </FormField>
      </div>

      <FormField id="prod-desc" label="Mô tả sản phẩm">
        <textarea
          id="prod-desc"
          rows={4}
          disabled={!canEdit}
          value={description}
          onChange={(e) => { setDescription(e.target.value); setDirty(true); }}
          className="w-full rounded-md border border-[#e5e2dc] px-3 py-2 text-sm disabled:bg-stone-50"
        />
      </FormField>

      <FormField id="prod-care" label="Hướng dẫn bảo quản (mỗi dòng một ý)">
        <textarea
          id="prod-care"
          rows={3}
          disabled={!canEdit}
          value={careText}
          onChange={(e) => { setCareText(e.target.value); setDirty(true); }}
          className="w-full rounded-md border border-[#e5e2dc] px-3 py-2 text-sm disabled:bg-stone-50"
        />
      </FormField>

      {attributes.length > 0 ? (
        <div className="mb-4">
          <div className="mb-1.5 text-xs font-semibold text-[#18181b]">Thuộc tính biến thể áp dụng</div>
          <div className="flex flex-wrap gap-3">
            {attributes.map((a) => (
              <label key={a.attributeId} className="flex items-center gap-1.5 text-xs">
                <input
                  type="checkbox"
                  disabled={!canEdit}
                  checked={reqAttrs.includes(a.attributeId)}
                  onChange={() => toggleAttr(a.attributeId)}
                />
                {a.attributeLabel}
              </label>
            ))}
          </div>
        </div>
      ) : null}

      {canEdit ? (
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={busy}
            className="rounded-md bg-[#7c4d2b] px-5 py-2 text-sm font-semibold text-white hover:bg-[#633c20] disabled:opacity-60"
          >
            {busy ? "Đang lưu..." : product ? "Lưu thay đổi" : "Tạo sản phẩm nháp"}
          </button>
        </div>
      ) : null}
    </form>
  );
}
