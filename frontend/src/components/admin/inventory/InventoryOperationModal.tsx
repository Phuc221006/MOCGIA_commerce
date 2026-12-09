"use client";

import React, { useMemo, useState } from "react";
import { FormField } from "@/components/admin/FormField";
import { AdminApiError } from "@/lib/admin-api";
import { adminInventoryApi, type InventoryBalance } from "@/lib/admin-inventory-api";

export type InventoryOperationKind = "RECEIPT" | "ISSUE" | "ADJUSTMENT";

const TITLES: Record<InventoryOperationKind, string> = {
  RECEIPT: "Nhập kho",
  ISSUE: "Xuất kho",
  ADJUSTMENT: "Điều chỉnh tồn kho",
};

const ERROR_MESSAGES: Record<string, string> = {
  ATP_NEGATIVE: "Thao tác sẽ làm tồn khả dụng (ATP) bị âm. Vui lòng kiểm tra lại số lượng.",
  INVALID_QUANTITY: "Số lượng không hợp lệ.",
  INSUFFICIENT_PERMISSION: "Bạn không có quyền thực hiện thao tác kho này.",
  INVENTORY_BALANCE_NOT_FOUND: "Không tìm thấy bản ghi tồn kho cho SKU và kho này.",
  INVALID_REQUEST: "Thông tin gửi lên chưa hợp lệ.",
};

export function InventoryOperationModal({
  kind,
  balance,
  onClose,
  onSuccess,
}: {
  kind: InventoryOperationKind;
  balance: InventoryBalance;
  onClose: () => void;
  onSuccess: (message: string) => void;
}) {
  const [qtyInput, setQtyInput] = useState(kind === "ADJUSTMENT" ? "" : "1");
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [idempotencyKey] = useState(() => crypto.randomUUID());

  const parsedQty = useMemo(() => {
    const trimmed = qtyInput.trim();
    if (!trimmed || !/^-?\d+$/.test(trimmed)) return null;
    return Number(trimmed);
  }, [qtyInput]);

  const delta = useMemo(() => {
    if (parsedQty === null) return null;
    if (kind === "RECEIPT") return parsedQty;
    if (kind === "ISSUE") return -parsedQty;
    return parsedQty;
  }, [kind, parsedQty]);

  const projectedOnHand = delta !== null ? balance.onHand + delta : balance.onHand;
  const projectedAtp = delta !== null ? balance.availableToPromise + delta : balance.availableToPromise;

  const validate = (): string | null => {
    if (parsedQty === null) return "Vui lòng nhập số lượng là số nguyên.";
    if (kind === "RECEIPT" && parsedQty < 1) return "Số lượng nhập kho phải lớn hơn 0.";
    if (kind === "ISSUE") {
      if (parsedQty < 1) return "Số lượng xuất kho phải lớn hơn 0.";
      if (parsedQty > balance.availableToPromise) {
        return `Số lượng xuất (${parsedQty}) vượt quá tồn khả dụng ATP (${balance.availableToPromise}).`;
      }
    }
    if (kind === "ADJUSTMENT") {
      if (parsedQty === 0) return "Số lượng điều chỉnh phải khác 0.";
      if (projectedAtp < 0 || projectedOnHand < 0) {
        return "Điều chỉnh sẽ làm tồn thực tế hoặc tồn khả dụng (ATP) bị âm.";
      }
    }
    if (!reason.trim()) return "Vui lòng nhập lý do thao tác.";
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }
    if (parsedQty === null) return;

    setBusy(true);
    setError(null);
    try {
      if (kind === "RECEIPT") {
        await adminInventoryApi.receive(
          { skuId: balance.skuId, warehouseId: balance.warehouseId, quantity: parsedQty, reason: reason.trim() },
          idempotencyKey
        );
        onSuccess(`Đã nhập ${parsedQty} ${balance.skuCode} vào kho.`);
      } else if (kind === "ISSUE") {
        await adminInventoryApi.issue(
          { skuId: balance.skuId, warehouseId: balance.warehouseId, quantity: parsedQty, reason: reason.trim() },
          idempotencyKey
        );
        onSuccess(`Đã xuất ${parsedQty} ${balance.skuCode} khỏi kho.`);
      } else {
        await adminInventoryApi.requestAdjustment(
          { skuId: balance.skuId, warehouseId: balance.warehouseId, quantityDelta: parsedQty, reason: reason.trim() },
          idempotencyKey
        );
        onSuccess(`Đã tạo yêu cầu điều chỉnh (${parsedQty > 0 ? `+${parsedQty}` : parsedQty}) cho ${balance.skuCode}, đang chờ Admin duyệt.`);
      }
    } catch (err) {
      if (err instanceof AdminApiError) {
        setError(ERROR_MESSAGES[err.code] ?? err.message);
      } else {
        setError("Không thể hoàn tất thao tác kho. Vui lòng thử lại.");
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="inv-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
    >
      <div className="w-full max-w-lg rounded-xl border border-[#e5e2dc] bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-[#7c4d2b]">
              {balance.skuCode}
            </div>
            <h2 id="inv-modal-title" className="mt-0.5 text-lg font-bold text-[#18181b]">
              {TITLES[kind]}
            </h2>
            <p className="mt-0.5 text-xs text-[#71717a]">{balance.productName}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            aria-label="Đóng"
            className="rounded-md px-2 py-1 text-sm text-[#71717a] hover:bg-stone-100"
          >
            ✕
          </button>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 rounded-lg border border-[#e5e2dc] bg-[#fafaf9] p-3 text-xs">
          <div>
            <div className="font-medium text-[#71717a]">Trước thao tác</div>
            <div className="mt-1 space-y-0.5 text-[#18181b]">
              <div>Tồn thực tế (On-hand): <b>{balance.onHand}</b></div>
              <div>Đang giữ (Reserved): <b>{balance.reserved}</b></div>
              <div>Khả dụng (ATP): <b>{balance.availableToPromise}</b></div>
            </div>
          </div>
          <div>
            <div className="font-medium text-[#71717a]">Dự kiến sau thao tác</div>
            <div className="mt-1 space-y-0.5 text-[#18181b]">
              <div>
                Tồn thực tế:{" "}
                <b className={projectedOnHand < 0 ? "text-red-700" : "text-[#7c4d2b]"}>
                  {projectedOnHand}
                </b>
              </div>
              <div>Đang giữ: <b>{balance.reserved}</b></div>
              <div>
                Khả dụng (ATP):{" "}
                <b className={projectedAtp < 0 ? "text-red-700" : "text-emerald-700"}>
                  {projectedAtp}
                </b>
              </div>
            </div>
          </div>
        </div>

        {kind === "ADJUSTMENT" ? (
          <div className="mt-3 rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
            Theo chính sách <b>ADM-02</b>, yêu cầu điều chỉnh sẽ được lưu ở trạng thái <b>Chờ duyệt</b> và cần Quản trị viên khác phê duyệt trước khi cập nhật tồn kho.
          </div>
        ) : null}

        {error ? (
          <div role="alert" className="mt-3 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-900">
            {error}
          </div>
        ) : null}

        <form onSubmit={(e) => void handleSubmit(e)} className="mt-4" noValidate>
          <FormField
            id="inv-qty"
            label={kind === "ADJUSTMENT" ? "Số lượng điều chỉnh (+/-)" : "Số lượng"}
            required
          >
            <input
              id="inv-qty"
              type="number"
              step={1}
              value={qtyInput}
              onChange={(e) => setQtyInput(e.target.value)}
              placeholder={kind === "ADJUSTMENT" ? "Ví dụ: 5 hoặc -2" : "Nhập số lượng > 0"}
              className="w-full rounded-md border border-[#e5e2dc] px-3 py-2 text-sm focus:border-[#7c4d2b] focus:outline-none"
            />
          </FormField>

          <FormField id="inv-reason" label="Lý do thực hiện" required>
            <textarea
              id="inv-reason"
              rows={2}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Nhập lý do (bắt buộc)..."
              className="w-full rounded-md border border-[#e5e2dc] px-3 py-2 text-sm focus:border-[#7c4d2b] focus:outline-none"
            />
          </FormField>

          <div className="mt-5 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              disabled={busy}
              className="rounded-md border border-[#e5e2dc] bg-white px-4 py-2 text-sm font-medium text-[#18181b] hover:bg-stone-50"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={busy}
              className="rounded-md bg-[#7c4d2b] px-4 py-2 text-sm font-semibold text-white hover:bg-[#633c20] disabled:opacity-60"
            >
              {busy ? "Đang xử lý..." : "Xác nhận"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
