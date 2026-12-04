"use client";

import React, { useState } from "react";
import { DataTable, type Column } from "@/components/admin/DataTable";
import { EmptyState } from "@/components/admin/EmptyState";
import { FormField } from "@/components/admin/FormField";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { useToast } from "@/components/admin/ToastProvider";
import { AdminApiError } from "@/lib/admin-api";
import { adminProductApi, type AdminPriceEntry, type AdminSku } from "@/lib/admin-product-api";

export function ProductPriceTab({
  skus,
  prices,
  canEdit,
  onReload,
}: {
  skus: AdminSku[];
  prices: AdminPriceEntry[];
  canEdit: boolean;
  onReload: () => void;
}) {
  const { push } = useToast();
  const [skuId, setSkuId] = useState(skus[0]?.id ?? "");
  const [amount, setAmount] = useState("");
  const [effectiveFrom, setEffectiveFrom] = useState("");
  const [effectiveTo, setEffectiveTo] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const num = Number(amount);
    if (!skuId || !Number.isInteger(num) || num <= 0 || !effectiveFrom) {
      setError("Vui lòng chọn SKU, nhập giá nguyên dương (VND) và thời gian bắt đầu hiệu lực.");
      return;
    }
    setBusy(true);
    try {
      await adminProductApi.createPrice(skuId, {
        amount: num,
        effectiveFrom: new Date(effectiveFrom).toISOString(),
        effectiveTo: effectiveTo ? new Date(effectiveTo).toISOString() : null,
      });
      setAmount("");
      push("Đã thêm mức giá mới.", "success");
      onReload();
    } catch (err) {
      if (err instanceof AdminApiError && err.status === 409) {
        setError("Khoảng thời gian hiệu lực bị chồng lấn với bảng giá hiện có của SKU này.");
      } else {
        setError(err instanceof AdminApiError ? err.message : "Không thể thêm giá bán.");
      }
    } finally {
      setBusy(false);
    }
  };

  const columns: Column<AdminPriceEntry>[] = [
    { key: "skuCode", header: "Mã SKU", render: (r) => <span className="font-mono text-xs font-bold">{r.skuCode}</span> },
    { key: "amount", header: "Giá bán (VND)", render: (r) => <b>{r.amount.toLocaleString("vi-VN")} ₫</b> },
    { key: "from", header: "Hiệu lực từ", render: (r) => <span className="text-xs">{new Date(r.effectiveFrom).toLocaleString("vi-VN")}</span> },
    { key: "to", header: "Đến", render: (r) => <span className="text-xs">{r.effectiveTo ? new Date(r.effectiveTo).toLocaleString("vi-VN") : "Không giới hạn"}</span> },
    {
      key: "status",
      header: "Trạng thái",
      render: (r) => (
        <StatusBadge
          label={r.status}
          variant={r.status === "ACTIVE" ? "green" : r.status === "SCHEDULED" ? "blue" : "gray"}
        />
      ),
    },
  ];

  return (
    <div className="space-y-5">
      {prices.length === 0 ? (
        <EmptyState title="Chưa có bảng giá" description="Thiết lập ít nhất một mức giá hiệu lực cho SKU trước khi xuất bản." />
      ) : (
        <DataTable columns={columns} rows={prices} rowKey={(r) => r.id} />
      )}

      {canEdit && skus.length > 0 ? (
        <form onSubmit={(e) => void handleSubmit(e)} className="rounded-lg border border-[#e5e2dc] bg-white p-5">
          <h3 className="mb-3 text-sm font-bold text-[#18181b]">Thêm bảng giá mới (VND)</h3>
          {error ? (
            <div role="alert" className="mb-3 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-900">
              {error}
            </div>
          ) : null}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <FormField id="price-sku" label="SKU" required>
              <select id="price-sku" value={skuId} onChange={(e) => setSkuId(e.target.value)} className="w-full rounded-md border border-[#e5e2dc] px-3 py-2 text-sm">
                {skus.map((s) => (
                  <option key={s.id} value={s.id}>{s.skuCode}</option>
                ))}
              </select>
            </FormField>

            <FormField id="price-amount" label="Số tiền (VND)" required>
              <input id="price-amount" type="number" min={1} step={1} value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="18500000" className="w-full rounded-md border border-[#e5e2dc] px-3 py-2 text-sm" />
            </FormField>

            <FormField id="price-from" label="Hiệu lực từ" required>
              <input id="price-from" type="datetime-local" value={effectiveFrom} onChange={(e) => setEffectiveFrom(e.target.value)} className="w-full rounded-md border border-[#e5e2dc] px-3 py-2 text-sm" />
            </FormField>

            <FormField id="price-to" label="Hiệu lực đến (tùy chọn)">
              <input id="price-to" type="datetime-local" value={effectiveTo} onChange={(e) => setEffectiveTo(e.target.value)} className="w-full rounded-md border border-[#e5e2dc] px-3 py-2 text-sm" />
            </FormField>
          </div>

          <div className="mt-2 flex justify-end">
            <button type="submit" disabled={busy} className="rounded-md bg-[#7c4d2b] px-4 py-2 text-sm font-semibold text-white hover:bg-[#633c20] disabled:opacity-60">
              {busy ? "Đang lưu..." : "Thêm mức giá"}
            </button>
          </div>
        </form>
      ) : null}
    </div>
  );
}
