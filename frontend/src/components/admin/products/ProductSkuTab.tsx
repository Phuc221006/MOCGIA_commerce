"use client";

import React, { useState } from "react";
import { EmptyState } from "@/components/admin/EmptyState";
import { FormField } from "@/components/admin/FormField";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { useToast } from "@/components/admin/ToastProvider";
import { adminProductApi, formatCatalogError, type AdminSku, type FulfillmentType } from "@/lib/admin-product-api";

export function ProductSkuTab({
  productId,
  skus,
  canEdit,
  onReload,
}: {
  productId: string;
  skus: AdminSku[];
  canEdit: boolean;
  onReload: () => void;
}) {
  const { push } = useToast();
  const [editing, setEditing] = useState<AdminSku | null>(null);
  const [skuCode, setSkuCode] = useState("");
  const [fulfillmentType, setFulfillmentType] = useState<FulfillmentType>("stock");
  const [widthMm, setWidthMm] = useState("");
  const [depthMm, setDepthMm] = useState("");
  const [heightMm, setHeightMm] = useState("");
  const [packageWidthMm, setPackageWidthMm] = useState("");
  const [packageDepthMm, setPackageDepthMm] = useState("");
  const [packageHeightMm, setPackageHeightMm] = useState("");
  const [weightGrams, setWeightGrams] = useState("");
  const [leadTimeMinDays, setLeadTimeMinDays] = useState("1");
  const [leadTimeMaxDays, setLeadTimeMaxDays] = useState("3");
  const [maxPerOrder, setMaxPerOrder] = useState("10");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const startEdit = (sku: AdminSku) => {
    setEditing(sku);
    setSkuCode(sku.skuCode);
    setFulfillmentType(sku.fulfillmentType);
    setWidthMm(sku.widthMm?.toString() ?? "");
    setDepthMm(sku.depthMm?.toString() ?? "");
    setHeightMm(sku.heightMm?.toString() ?? "");
    setPackageWidthMm(sku.packageWidthMm?.toString() ?? "");
    setPackageDepthMm(sku.packageDepthMm?.toString() ?? "");
    setPackageHeightMm(sku.packageHeightMm?.toString() ?? "");
    setWeightGrams(sku.weightGrams?.toString() ?? "");
    setLeadTimeMinDays(sku.leadTimeMinDays?.toString() ?? "");
    setLeadTimeMaxDays(sku.leadTimeMaxDays?.toString() ?? "");
    setMaxPerOrder(sku.maxPerOrder?.toString() ?? "");
    setError(null);
  };

  const resetForm = () => {
    setEditing(null);
    setSkuCode("");
    setFulfillmentType("stock");
    setWidthMm("");
    setDepthMm("");
    setHeightMm("");
    setPackageWidthMm("");
    setPackageDepthMm("");
    setPackageHeightMm("");
    setWeightGrams("");
    setLeadTimeMinDays("1");
    setLeadTimeMaxDays("3");
    setMaxPerOrder("10");
    setError(null);
  };

  const toNum = (val: string) => (val.trim() ? Number(val) : null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!editing && !skuCode.trim()) {
      setError("Vui lòng nhập Mã SKU.");
      return;
    }

    setBusy(true);
    try {
      if (editing) {
        await adminProductApi.updateSku(editing.id, {
          fulfillmentType,
          widthMm: toNum(widthMm),
          depthMm: toNum(depthMm),
          heightMm: toNum(heightMm),
          packageWidthMm: toNum(packageWidthMm),
          packageDepthMm: toNum(packageDepthMm),
          packageHeightMm: toNum(packageHeightMm),
          weightGrams: toNum(weightGrams),
          leadTimeMinDays: toNum(leadTimeMinDays),
          leadTimeMaxDays: toNum(leadTimeMaxDays),
          maxPerOrder: toNum(maxPerOrder),
          version: editing.version,
        });
        push(`Đã cập nhật SKU ${editing.skuCode}.`, "success");
      } else {
        await adminProductApi.createSku(productId, {
          skuCode: skuCode.trim(),
          fulfillmentType,
          widthMm: toNum(widthMm),
          depthMm: toNum(depthMm),
          heightMm: toNum(heightMm),
          packageWidthMm: toNum(packageWidthMm),
          packageDepthMm: toNum(packageDepthMm),
          packageHeightMm: toNum(packageHeightMm),
          weightGrams: toNum(weightGrams),
          leadTimeMinDays: toNum(leadTimeMinDays),
          leadTimeMaxDays: toNum(leadTimeMaxDays),
          maxPerOrder: toNum(maxPerOrder),
        });
        push(`Đã tạo SKU ${skuCode.trim()}.`, "success");
      }
      resetForm();
      onReload();
    } catch (err) {
      setError(formatCatalogError(err, "Không thể lưu SKU."));
    } finally {
      setBusy(false);
    }
  };

  const toggleStatus = async (sku: AdminSku) => {
    setBusy(true);
    try {
      if (sku.status === "ACTIVE") {
        await adminProductApi.discontinueSku(sku.id);
        push(`Đã ngừng bán SKU ${sku.skuCode}.`, "success");
      } else {
        await adminProductApi.activateSku(sku.id);
        push(`Đã kích hoạt SKU ${sku.skuCode}.`, "success");
      }
      onReload();
    } catch (err) {
      push(formatCatalogError(err, "Không thể đổi trạng thái SKU."), "error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      {skus.length === 0 ? (
        <EmptyState title="Chưa có SKU nào" description="Sản phẩm cần ít nhất 1 SKU ACTIVE để có thể xuất bản." />
      ) : (
        <div className="overflow-x-auto rounded-lg border border-[#e5e2dc] bg-white">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="border-b border-[#e5e2dc] bg-[#faf8f5] text-xs uppercase text-[#71717a]">
              <tr>
                <th className="px-4 py-3">Mã SKU (Bất biến)</th>
                <th className="px-4 py-3">Kích thước / Trọng lượng</th>
                <th className="px-4 py-3">Cung ứng / Lead time</th>
                <th className="px-4 py-3">Phiên bản</th>
                <th className="px-4 py-3">Trạng thái</th>
                {canEdit ? <th className="px-4 py-3">Hành động</th> : null}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e5e2dc]">
              {skus.map((sku) => (
                <tr key={sku.id}>
                  <td className="px-4 py-3 font-mono text-xs font-semibold">{sku.skuCode}</td>
                  <td className="px-4 py-3 text-xs text-[#52525b]">
                    {sku.widthMm ?? "—"}×{sku.depthMm ?? "—"}×{sku.heightMm ?? "—"} mm · {sku.weightGrams ?? "—"} g
                  </td>
                  <td className="px-4 py-3 text-xs">
                    {sku.fulfillmentType} ({sku.leadTimeMinDays ?? "?"}–{sku.leadTimeMaxDays ?? "?"} ngày)
                  </td>
                  <td className="px-4 py-3 font-mono text-xs">v{sku.version}</td>
                  <td className="px-4 py-3">
                    <StatusBadge
                      label={sku.status}
                      variant={sku.status === "ACTIVE" ? "green" : sku.status === "DISCONTINUED" ? "red" : "gray"}
                    />
                  </td>
                  {canEdit ? (
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1.5">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => startEdit(sku)}
                          className="rounded border border-[#e5e2dc] px-2.5 py-1 text-xs hover:bg-stone-50"
                        >
                          Sửa
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => void toggleStatus(sku)}
                          className="rounded border border-[#e5e2dc] px-2.5 py-1 text-xs hover:bg-stone-50"
                        >
                          {sku.status === "ACTIVE" ? "Ngừng bán" : "Kích hoạt"}
                        </button>
                      </div>
                    </td>
                  ) : null}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {canEdit ? (
        <form onSubmit={handleSave} className="space-y-4 rounded-lg border border-[#e5e2dc] bg-white p-5">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-[#18181b]">
              {editing ? `Cập nhật SKU: ${editing.skuCode}` : "Thêm SKU / Biến thể mới"}
            </h3>
            {editing ? (
              <button type="button" onClick={resetForm} className="text-xs text-[#7c4d2b] hover:underline">
                Hủy sửa
              </button>
            ) : null}
          </div>
          {error ? <div role="alert" className="rounded bg-red-50 p-3 text-xs text-red-800">{error}</div> : null}

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <FormField id="sku-code" label="Mã SKU (không thể sửa sau khi tạo)" required>
              <input
                id="sku-code"
                value={skuCode}
                disabled={Boolean(editing)}
                onChange={(e) => setSkuCode(e.target.value)}
                placeholder="MG-SOFA-01-NAU"
                className="w-full rounded-md border border-[#e5e2dc] px-3 py-2 font-mono text-sm disabled:bg-stone-100"
              />
            </FormField>
            <FormField id="sku-fulfillment" label="Loại cung ứng" required>
              <select
                id="sku-fulfillment"
                value={fulfillmentType}
                onChange={(e) => setFulfillmentType(e.target.value as FulfillmentType)}
                className="w-full rounded-md border border-[#e5e2dc] bg-white px-3 py-2 text-sm"
              >
                <option value="stock">Có sẵn tại kho (stock)</option>
                <option value="transfer">Điều chuyển kho (transfer)</option>
                <option value="made_to_order">Đặt sản xuất (made_to_order)</option>
              </select>
            </FormField>
            <FormField id="sku-weight" label="Trọng lượng (gram)">
              <input id="sku-weight" type="number" value={weightGrams} onChange={(e) => setWeightGrams(e.target.value)} className="w-full rounded-md border border-[#e5e2dc] px-3 py-2 text-sm" />
            </FormField>
            <FormField id="sku-width" label="Rộng (mm)">
              <input id="sku-width" type="number" value={widthMm} onChange={(e) => setWidthMm(e.target.value)} className="w-full rounded-md border border-[#e5e2dc] px-3 py-2 text-sm" />
            </FormField>
            <FormField id="sku-depth" label="Sâu (mm)">
              <input id="sku-depth" type="number" value={depthMm} onChange={(e) => setDepthMm(e.target.value)} className="w-full rounded-md border border-[#e5e2dc] px-3 py-2 text-sm" />
            </FormField>
            <FormField id="sku-height" label="Cao (mm)">
              <input id="sku-height" type="number" value={heightMm} onChange={(e) => setHeightMm(e.target.value)} className="w-full rounded-md border border-[#e5e2dc] px-3 py-2 text-sm" />
            </FormField>
            <FormField id="sku-pkg-width" label="Đóng gói Rộng (mm)">
              <input id="sku-pkg-width" type="number" value={packageWidthMm} onChange={(e) => setPackageWidthMm(e.target.value)} className="w-full rounded-md border border-[#e5e2dc] px-3 py-2 text-sm" />
            </FormField>
            <FormField id="sku-pkg-depth" label="Đóng gói Sâu (mm)">
              <input id="sku-pkg-depth" type="number" value={packageDepthMm} onChange={(e) => setPackageDepthMm(e.target.value)} className="w-full rounded-md border border-[#e5e2dc] px-3 py-2 text-sm" />
            </FormField>
            <FormField id="sku-pkg-height" label="Đóng gói Cao (mm)">
              <input id="sku-pkg-height" type="number" value={packageHeightMm} onChange={(e) => setPackageHeightMm(e.target.value)} className="w-full rounded-md border border-[#e5e2dc] px-3 py-2 text-sm" />
            </FormField>
            <FormField id="sku-lead-min" label="Lead time tối thiểu (ngày)">
              <input id="sku-lead-min" type="number" value={leadTimeMinDays} onChange={(e) => setLeadTimeMinDays(e.target.value)} className="w-full rounded-md border border-[#e5e2dc] px-3 py-2 text-sm" />
            </FormField>
            <FormField id="sku-lead-max" label="Lead time tối đa (ngày)">
              <input id="sku-lead-max" type="number" value={leadTimeMaxDays} onChange={(e) => setLeadTimeMaxDays(e.target.value)} className="w-full rounded-md border border-[#e5e2dc] px-3 py-2 text-sm" />
            </FormField>
            <FormField id="sku-max-order" label="Giới hạn mỗi đơn (maxPerOrder)">
              <input id="sku-max-order" type="number" value={maxPerOrder} onChange={(e) => setMaxPerOrder(e.target.value)} className="w-full rounded-md border border-[#e5e2dc] px-3 py-2 text-sm" />
            </FormField>
          </div>

          <div className="flex justify-end">
            <button type="submit" disabled={busy} className="rounded-md bg-[#7c4d2b] px-4 py-2 text-sm font-semibold text-white hover:bg-[#633c20] disabled:opacity-60">
              {busy ? "Đang lưu..." : editing ? "Lưu cập nhật SKU" : "Thêm SKU"}
            </button>
          </div>
        </form>
      ) : null}
    </div>
  );
}
