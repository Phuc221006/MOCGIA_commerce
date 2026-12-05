"use client";

import React, { useEffect, useState } from "react";
import { FormField } from "@/components/admin/FormField";
import { useToast } from "@/components/admin/ToastProvider";
import { AdminApiError } from "@/lib/admin-api";
import { adminProductApi, formatCatalogError, type AdminCategory, type AdminProductDetail } from "@/lib/admin-product-api";

export function ProductGeneralTab({
  product,
  categories,
  canEdit,
  onSaved,
}: {
  product: AdminProductDetail | null;
  categories: AdminCategory[];
  canEdit: boolean;
  onSaved: (saved: AdminProductDetail) => void;
}) {
  const { push } = useToast();
  const [name, setName] = useState(product?.name ?? "");
  const [slug, setSlug] = useState(product?.slug ?? "");
  const [categoryId, setCategoryId] = useState(product?.categoryId ?? "");
  const [description, setDescription] = useState(product?.description ?? "");
  const [busy, setBusy] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [conflict, setConflict] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!dirty) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [dirty]);

  const markDirty = () => {
    if (!dirty) setDirty(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setConflict(false);
    if (!name.trim() || !slug.trim() || !categoryId) {
      setError("Vui lòng nhập Tên sản phẩm, Slug và chọn Danh mục.");
      return;
    }

    setBusy(true);
    try {
      const saved = product
        ? await adminProductApi.updateProduct(product.id, {
            name: name.trim(),
            slug: slug.trim(),
            categoryId,
            description: description.trim(),
            version: product.version,
          })
        : await adminProductApi.createProduct({
            name: name.trim(),
            slug: slug.trim(),
            categoryId,
            description: description.trim(),
          });
      setDirty(false);
      push(product ? "Đã lưu thông tin sản phẩm." : "Đã tạo sản phẩm ở trạng thái DRAFT.", "success");
      onSaved(saved);
    } catch (err) {
      if (err instanceof AdminApiError && err.code === "VERSION_CONFLICT") {
        setConflict(true);
      }
      setError(formatCatalogError(err, "Không thể lưu thông tin sản phẩm."));
    } finally {
      setBusy(false);
    }
  };

  const readOnly = !canEdit || product?.status === "ARCHIVED";

  return (
    <form onSubmit={handleSubmit} className="space-y-5 rounded-lg border border-[#e5e2dc] bg-white p-5">
      {conflict ? (
        <div role="alert" className="rounded-md border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
          Dữ liệu sản phẩm đã được cập nhật bởi phiên khác hoặc đã bị lưu trữ (`VERSION_CONFLICT`). Vui lòng tải lại trang trước khi lưu.
        </div>
      ) : null}
      {error ? (
        <div role="alert" className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-800">
          {error}
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <FormField id="product-name" label="Tên sản phẩm" required>
          <input
            id="product-name"
            value={name}
            disabled={readOnly}
            onChange={(e) => {
              setName(e.target.value);
              markDirty();
            }}
            className="w-full rounded-md border border-[#e5e2dc] px-3 py-2 text-sm disabled:bg-stone-50"
            placeholder="Ví dụ: Bàn ăn gỗ sồi Mộc Gia"
          />
        </FormField>

        <FormField id="product-slug" label="Slug đường dẫn" required hint="Chỉ dùng chữ thường, số và dấu gạch ngang.">
          <input
            id="product-slug"
            value={slug}
            disabled={readOnly}
            onChange={(e) => {
              setSlug(e.target.value);
              markDirty();
            }}
            className="w-full rounded-md border border-[#e5e2dc] px-3 py-2 font-mono text-sm disabled:bg-stone-50"
            placeholder="ban-an-go-soi-moc-gia"
          />
        </FormField>

        <FormField id="product-category" label="Danh mục" required>
          <select
            id="product-category"
            value={categoryId}
            disabled={readOnly}
            onChange={(e) => {
              setCategoryId(e.target.value);
              markDirty();
            }}
            className="w-full rounded-md border border-[#e5e2dc] bg-white px-3 py-2 text-sm disabled:bg-stone-50"
          >
            <option value="">-- Chọn danh mục ACTIVE --</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id} disabled={c.status === "ARCHIVED"}>
                {c.name} ({c.status})
              </option>
            ))}
          </select>
        </FormField>

        {product ? (
          <FormField id="product-version" label="Phiên bản dữ liệu (Optimistic Lock)">
            <input id="product-version" value={`v${product.version}`} disabled className="w-full rounded-md border border-[#e5e2dc] bg-stone-50 px-3 py-2 font-mono text-sm" />
          </FormField>
        ) : null}
      </div>

      <FormField id="product-description" label="Mô tả sản phẩm">
        <textarea
          id="product-description"
          rows={4}
          value={description}
          disabled={readOnly}
          onChange={(e) => {
            setDescription(e.target.value);
            markDirty();
          }}
          className="w-full rounded-md border border-[#e5e2dc] px-3 py-2 text-sm disabled:bg-stone-50"
        />
      </FormField>

      {product?.warranty || (product?.careInstructions && product.careInstructions.length > 0) ? (
        <div className="rounded-md border border-[#e5e2dc] bg-[#faf8f5] p-3 text-xs text-[#52525b]">
          <div><b>Bảo hành:</b> {product.warranty ?? "Chưa cấu hình"}</div>
          {product.careInstructions.length > 0 ? (
            <div className="mt-1"><b>Bảo quản:</b> {product.careInstructions.join("; ")}</div>
          ) : null}
        </div>
      ) : null}

      {!readOnly ? (
        <div className="flex items-center justify-end gap-3">
          {dirty ? <span className="text-xs text-amber-700">Có thay đổi chưa lưu</span> : null}
          <button
            type="submit"
            disabled={busy}
            className="rounded-md bg-[#7c4d2b] px-4 py-2 text-sm font-semibold text-white hover:bg-[#633c20] disabled:opacity-60"
          >
            {busy ? "Đang lưu..." : product ? "Lưu thay đổi" : "Tạo sản phẩm DRAFT"}
          </button>
        </div>
      ) : null}
    </form>
  );
}
