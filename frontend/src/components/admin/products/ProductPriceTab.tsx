"use client";

import React, { useState } from "react";
import { EmptyState } from "@/components/admin/EmptyState";
import { FormField } from "@/components/admin/FormField";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { useToast } from "@/components/admin/ToastProvider";
import { adminProductApi, formatCatalogError, type AdminPriceEntry, type AdminSku } from "@/lib/admin-product-api";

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
  const effectiveSkuId = skuId && skus.some((s) => s.id === skuId) ? skuId : (skus[0]?.id ?? "");
  const [amount, setAmount] = useState("");
  const [effectiveFrom, setEffectiveFrom] = useState("");
  const [effectiveTo, setEffectiveTo] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const vnd = Number(amount);
    if (!effectiveSkuId || !Number.isInteger(vnd) || vnd <= 0 || !effectiveFrom) {
      setError("Vui lòng chọn SKU, nhập giá bán số nguyên VND > 0 và thời điểm hiệu lực.");
      return;
    }
    const targetSku = skus.find((s) => s.id === effectiveSkuId);
    setBusy(true);
    try {
      await adminProductApi.createPrice(effectiveSkuId, targetSku?.skuCode ?? effectiveSkuId, {
        amount: vnd,
        effectiveFrom: new Date(effectiveFrom).toISOString(),
        effectiveTo: effectiveTo ? new Date(effectiveTo).toISOString() : null,
      });
      setAmount("");
      setEffectiveTo("");
      push("Đã thêm bảng giá mới.", "success");
      onReload();
    } catch (err) {
      setError(formatCatalogError(err, "Không thể lưu giá bán."));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      {prices.length === 0 ? (
        <EmptyState title="Chưa có lịch sử giá" description="Mỗi SKU cần ít nhất 1 khoảng giá hiệu lực để xuất bản." />
      ) : (
        <div className="overflow-x-auto rounded-lg border border-[#e5e2dc] bg-white">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead className="border-b border-[#e5e2dc] bg-[#faf8f5] text-xs uppercase text-[#71717a]">
              <tr>
                <th className="px-4 py-3">Mã SKU</th>
                <th className="px-4 py-3">Giá bán (VND)</th>
                <th className="px-4 py-3">Hiệu lực từ</th>
                <th className="px-4 py-3">Đến</th>
                <th className="px-4 py-3">Trạng thái</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e5e2dc]">
              {prices.map((p) => (
                <tr key={p.id}>
                  <td className="px-4 py-3 font-mono text-xs font-semibold">{p.skuCode}</td>
                  <td className="px-4 py-3 font-semibold">{p.amount.toLocaleString("vi-VN")} ₫</td>
                  <td className="px-4 py-3 text-xs">{new Date(p.effectiveFrom).toLocaleString("vi-VN")}</td>
                  <td className="px-4 py-3 text-xs">{p.effectiveTo ? new Date(p.effectiveTo).toLocaleString("vi-VN") : "Không giới hạn"}</td>
                  <td className="px-4 py-3">
                    <StatusBadge
                      label={p.status}
                      variant={p.status === "ACTIVE" ? "green" : p.status === "SCHEDULED" ? "blue" : "gray"}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {canEdit && skus.length > 0 ? (
        <form onSubmit={handleSubmit} className="space-y-4 rounded-lg border border-[#e5e2dc] bg-white p-5">
          <h3 className="text-base font-bold text-[#18181b]">Thêm bảng giá mới (VND)</h3>
          {error ? <div role="alert" className="rounded bg-red-50 p-3 text-xs text-red-800">{error}</div> : null}

          <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
            <FormField id="price-sku" label="SKU" required>
              <select id="price-sku" value={effectiveSkuId} onChange={(e) => setSkuId(e.target.value)} className="w-full rounded-md border border-[#e5e2dc] bg-white px-3 py-2 text-sm">
                {skus.map((s) => (
                  <option key={s.id} value={s.id}>{s.skuCode}</option>
                ))}
              </select>
            </FormField>
            <FormField id="price-amount" label="Số tiền (VND)" required>
              <input id="price-amount" type="number" min={1000} step={1} value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="18500000" className="w-full rounded-md border border-[#e5e2dc] px-3 py-2 text-sm" />
            </FormField>
            <FormField id="price-from" label="Hiệu lực từ" required>
              <input id="price-from" type="datetime-local" value={effectiveFrom} onChange={(e) => setEffectiveFrom(e.target.value)} className="w-full rounded-md border border-[#e5e2dc] px-3 py-2 text-sm" />
            </FormField>
            <FormField id="price-to" label="Hiệu lực đến (tùy chọn)">
              <input id="price-to" type="datetime-local" value={effectiveTo} onChange={(e) => setEffectiveTo(e.target.value)} className="w-full rounded-md border border-[#e5e2dc] px-3 py-2 text-sm" />
            </FormField>
          </div>

          <div className="flex justify-end">
            <button type="submit" disabled={busy} className="rounded-md bg-[#7c4d2b] px-4 py-2 text-sm font-semibold text-white hover:bg-[#633c20] disabled:opacity-60">
              {busy ? "Đang lưu..." : "Thêm mức giá"}
            </button>
          </div>
        </form>
      ) : null}
    </div>
  );
}
