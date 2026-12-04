"use client";

import React, { useState } from "react";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { DataTable, type Column } from "@/components/admin/DataTable";
import { EmptyState } from "@/components/admin/EmptyState";
import { FormField } from "@/components/admin/FormField";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { useToast } from "@/components/admin/ToastProvider";
import { AdminApiError } from "@/lib/admin-api";
import {
  adminProductApi,
  type AdminAttributeOption,
  type AdminSku,
  type FulfillmentType,
} from "@/lib/admin-product-api";

export function ProductSkuTab({
  productId,
  skus,
  attributes,
  canEdit,
  onReload,
}: {
  productId: string;
  skus: AdminSku[];
  attributes: AdminAttributeOption[];
  canEdit: boolean;
  onReload: () => void;
}) {
  const { push } = useToast();
  const [skuCode, setSkuCode] = useState("");
  const [fulfillmentType, setFulfillmentType] = useState<FulfillmentType>("stock");
  const [widthMm, setWidthMm] = useState("");
  const [depthMm, setDepthMm] = useState("");
  const [heightMm, setHeightMm] = useState("");
  const [pkgW, setPkgW] = useState("");
  const [pkgD, setPkgD] = useState("");
  const [pkgH, setPkgH] = useState("");
  const [weightGrams, setWeightGrams] = useState("");
  const [leadMin, setLeadMin] = useState("1");
  const [leadMax, setLeadMax] = useState("3");
  const [isDefault, setIsDefault] = useState(false);
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmTarget, setConfirmTarget] = useState<{ sku: AdminSku; action: "activate" | "discontinue" } | null>(null);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!/^[A-Z0-9][A-Z0-9_-]*$/.test(skuCode.trim())) {
      setError("Mã SKU chỉ gồm chữ hoa, số, gạch dưới hoặc gạch ngang (bất biến sau khi tạo).");
      return;
    }
    setBusy(true);
    try {
      await adminProductApi.createSku(productId, {
        skuCode: skuCode.trim(),
        fulfillmentType,
        widthMm: widthMm ? Number(widthMm) : null,
        depthMm: depthMm ? Number(depthMm) : null,
        heightMm: heightMm ? Number(heightMm) : null,
        packageWidthMm: pkgW ? Number(pkgW) : null,
        packageDepthMm: pkgD ? Number(pkgD) : null,
        packageHeightMm: pkgH ? Number(pkgH) : null,
        weightGrams: weightGrams ? Number(weightGrams) : null,
        leadTimeMinDays: leadMin ? Number(leadMin) : 0,
        leadTimeMaxDays: leadMax ? Number(leadMax) : 0,
        isDefault,
        options: Object.entries(selectedOptions)
          .filter(([, v]) => Boolean(v))
          .map(([attributeId, valueId]) => ({ attributeId, valueId })),
      });
      setSkuCode("");
      push("Đã tạo SKU mới.", "success");
      onReload();
    } catch (err) {
      setError(err instanceof AdminApiError ? err.message : "Không thể tạo SKU.");
    } finally {
      setBusy(false);
    }
  };

  const handleStatusChange = async () => {
    if (!confirmTarget) return;
    setBusy(true);
    try {
      if (confirmTarget.action === "activate") {
        await adminProductApi.activateSku(confirmTarget.sku.id);
        push(`Đã kích hoạt SKU ${confirmTarget.sku.skuCode}.`, "success");
      } else {
        await adminProductApi.discontinueSku(confirmTarget.sku.id);
        push(`Đã ngừng bán SKU ${confirmTarget.sku.skuCode}.`, "success");
      }
      setConfirmTarget(null);
      onReload();
    } catch (err) {
      push(err instanceof AdminApiError ? err.message : "Thao tác SKU thất bại.", "error");
    } finally {
      setBusy(false);
    }
  };

  const columns: Column<AdminSku>[] = [
    {
      key: "skuCode",
      header: "Mã SKU (Bất biến)",
      render: (r) => (
        <div>
          <span className="font-mono text-xs font-bold">{r.skuCode}</span>
          {r.isDefault ? <span className="ml-2"><StatusBadge label="Mặc định" variant="blue" /></span> : null}
        </div>
      ),
    },
    {
      key: "options",
      header: "Thuộc tính",
      render: (r) => r.options.map((o) => `${o.attributeCode}: ${o.valueLabel}`).join(" · ") || "—",
    },
    {
      key: "dims",
      header: "Kích thước / Trọng lượng",
      render: (r) =>
        `${r.widthMm ?? "-"}×${r.depthMm ?? "-"}×${r.heightMm ?? "-"} mm · ${r.weightGrams ?? "-"} g`,
    },
    {
      key: "fulfillment",
      header: "Cung ứng / Lead time",
      render: (r) => `${r.fulfillmentType} (${r.leadTimeMinDays ?? 0}–${r.leadTimeMaxDays ?? 0} ngày)`,
    },
    {
      key: "status",
      header: "Trạng thái",
      render: (r) => (
        <StatusBadge
          label={r.status}
          variant={r.status === "ACTIVE" ? "green" : r.status === "DISCONTINUED" ? "red" : "gray"}
        />
      ),
    },
    {
      key: "actions",
      header: "Hành động",
      render: (r) =>
        canEdit ? (
          <div className="flex gap-2">
            {r.status !== "ACTIVE" ? (
              <button
                type="button"
                onClick={() => setConfirmTarget({ sku: r, action: "activate" })}
                className="rounded border border-[#e5e2dc] px-2.5 py-1 text-xs font-medium hover:bg-stone-50"
              >
                Kích hoạt
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmTarget({ sku: r, action: "discontinue" })}
                className="rounded border border-red-200 px-2.5 py-1 text-xs font-medium text-red-700 hover:bg-red-50"
              >
                Ngừng bán
              </button>
            )}
          </div>
        ) : (
          "—"
        ),
    },
  ];

  return (
    <div className="space-y-5">
      {skus.length === 0 ? (
        <EmptyState title="Chưa có SKU nào" description="Mỗi sản phẩm cần ít nhất 1 SKU ACTIVE để có thể xuất bản." />
      ) : (
        <DataTable columns={columns} rows={skus} rowKey={(r) => r.id} />
      )}

      {canEdit ? (
        <form onSubmit={(e) => void handleCreate(e)} className="rounded-lg border border-[#e5e2dc] bg-white p-5">
          <h3 className="mb-3 text-sm font-bold text-[#18181b]">Thêm SKU / Biến thể mới</h3>
          {error ? (
            <div role="alert" className="mb-3 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-900">
              {error}
            </div>
          ) : null}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <FormField id="sku-code" label="Mã SKU (không thể sửa sau khi tạo)" required>
              <input
                id="sku-code"
                value={skuCode}
                onChange={(e) => setSkuCode(e.target.value.toUpperCase())}
                placeholder="MG-SOFA-01-NAU"
                className="w-full rounded-md border border-[#e5e2dc] px-3 py-2 font-mono text-sm"
              />
            </FormField>

            <FormField id="sku-fulfill" label="Loại cung ứng" required>
              <select
                id="sku-fulfill"
                value={fulfillmentType}
                onChange={(e) => setFulfillmentType(e.target.value as FulfillmentType)}
                className="w-full rounded-md border border-[#e5e2dc] px-3 py-2 text-sm"
              >
                <option value="stock">Có sẵn tại kho (stock)</option>
                <option value="transfer">Điều chuyển kho (transfer)</option>
                <option value="made_to_order">Đặt sản xuất (made_to_order)</option>
              </select>
            </FormField>

            <FormField id="sku-weight" label="Trọng lượng (gram)">
              <input id="sku-weight" type="number" min={1} value={weightGrams} onChange={(e) => setWeightGrams(e.target.value)} className="w-full rounded-md border border-[#e5e2dc] px-3 py-2 text-sm" />
            </FormField>

            <FormField id="sku-w" label="Rộng (mm)"><input id="sku-w" type="number" min={1} value={widthMm} onChange={(e) => setWidthMm(e.target.value)} className="w-full rounded-md border border-[#e5e2dc] px-3 py-2 text-sm" /></FormField>
            <FormField id="sku-d" label="Sâu (mm)"><input id="sku-d" type="number" min={1} value={depthMm} onChange={(e) => setDepthMm(e.target.value)} className="w-full rounded-md border border-[#e5e2dc] px-3 py-2 text-sm" /></FormField>
            <FormField id="sku-h" label="Cao (mm)"><input id="sku-h" type="number" min={1} value={heightMm} onChange={(e) => setHeightMm(e.target.value)} className="w-full rounded-md border border-[#e5e2dc] px-3 py-2 text-sm" /></FormField>

            <FormField id="pkg-w" label="Đóng gói Rộng (mm)"><input id="pkg-w" type="number" min={1} value={pkgW} onChange={(e) => setPkgW(e.target.value)} className="w-full rounded-md border border-[#e5e2dc] px-3 py-2 text-sm" /></FormField>
            <FormField id="pkg-d" label="Đóng gói Sâu (mm)"><input id="pkg-d" type="number" min={1} value={pkgD} onChange={(e) => setPkgD(e.target.value)} className="w-full rounded-md border border-[#e5e2dc] px-3 py-2 text-sm" /></FormField>
            <FormField id="pkg-h" label="Đóng gói Cao (mm)"><input id="pkg-h" type="number" min={1} value={pkgH} onChange={(e) => setPkgH(e.target.value)} className="w-full rounded-md border border-[#e5e2dc] px-3 py-2 text-sm" /></FormField>

            <FormField id="lead-min" label="Lead time tối thiểu (ngày)"><input id="lead-min" type="number" min={0} value={leadMin} onChange={(e) => setLeadMin(e.target.value)} className="w-full rounded-md border border-[#e5e2dc] px-3 py-2 text-sm" /></FormField>
            <FormField id="lead-max" label="Lead time tối đa (ngày)"><input id="lead-max" type="number" min={0} value={leadMax} onChange={(e) => setLeadMax(e.target.value)} className="w-full rounded-md border border-[#e5e2dc] px-3 py-2 text-sm" /></FormField>

            {attributes.map((attr) => (
              <FormField key={attr.attributeId} id={`attr-${attr.attributeCode}`} label={attr.attributeLabel} required={attr.required}>
                <select
                  id={`attr-${attr.attributeCode}`}
                  value={selectedOptions[attr.attributeId] ?? ""}
                  onChange={(e) => setSelectedOptions((prev) => ({ ...prev, [attr.attributeId]: e.target.value }))}
                  className="w-full rounded-md border border-[#e5e2dc] px-3 py-2 text-sm"
                >
                  <option value="">-- Chọn {attr.attributeLabel} --</option>
                  {attr.values.map((v) => (
                    <option key={v.id} value={v.id}>{v.label}</option>
                  ))}
                </select>
              </FormField>
            ))}
          </div>

          <label className="mt-2 flex items-center gap-2 text-xs font-medium">
            <input type="checkbox" checked={isDefault} onChange={(e) => setIsDefault(e.target.checked)} />
            Đặt làm SKU mặc định của sản phẩm
          </label>

          <div className="mt-4 flex justify-end">
            <button type="submit" disabled={busy} className="rounded-md bg-[#7c4d2b] px-4 py-2 text-sm font-semibold text-white hover:bg-[#633c20] disabled:opacity-60">
              {busy ? "Đang tạo..." : "Thêm SKU"}
            </button>
          </div>
        </form>
      ) : null}

      <ConfirmDialog
        open={Boolean(confirmTarget)}
        title={confirmTarget?.action === "activate" ? "Kích hoạt SKU" : "Ngừng bán SKU"}
        message={
          confirmTarget?.action === "discontinue"
            ? `Ngừng bán SKU ${confirmTarget.sku.skuCode}? SKU không bị xóa cứng để bảo toàn lịch sử đơn hàng.`
            : `Kích hoạt SKU ${confirmTarget?.sku.skuCode} để cho phép bán trên cửa hàng?`
        }
        onConfirm={() => void handleStatusChange()}
        onCancel={() => setConfirmTarget(null)}
        busy={busy}
      />
    </div>
  );
}
