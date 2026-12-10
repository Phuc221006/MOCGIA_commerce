"use client";

import React, { useEffect, useState } from "react";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { ErrorState } from "@/components/admin/ErrorState";
import { LoadingState } from "@/components/admin/LoadingState";
import { useToast } from "@/components/admin/ToastProvider";
import { AdminApiError, type AdminSessionContext } from "@/lib/admin-api";
import {
  adminOrderApi,
  type AdminOrderDetail,
  type FulfillmentTargetStatus,
} from "@/lib/admin-order-api";
import {
  EVENT_TYPE_LABELS,
  formatVietnamTime,
  formatVndAmount,
  FulfillmentStatusBadge,
  OrderStatusBadge,
  PAYMENT_METHOD_LABELS,
  PaymentStatusBadge,
} from "./OrderStatusBadges";

function buildFulfillmentAction(detail: AdminOrderDetail): {
  target: FulfillmentTargetStatus;
  label: string;
} | null {
  if (detail.orderStatus !== "CONFIRMED") return null;
  if (detail.fulfillmentStatus === "UNFULFILLED") {
    return { target: "PREPARING", label: "Chuẩn bị hàng" };
  }
  if (detail.fulfillmentStatus === "PREPARING") {
    return { target: "SHIPPING", label: "Giao hàng" };
  }
  if (detail.fulfillmentStatus === "SHIPPING") {
    return { target: "DELIVERED", label: "Giao thành công" };
  }
  return null;
}

function canCancelOrder(detail: AdminOrderDetail): boolean {
  const validOrder =
    detail.orderStatus === "PENDING_PAYMENT" || detail.orderStatus === "CONFIRMED";
  const validFulfillment =
    detail.fulfillmentStatus === "UNFULFILLED" || detail.fulfillmentStatus === "PREPARING";
  return validOrder && detail.paymentStatus !== "PAID" && validFulfillment;
}

function canReconcileOrder(detail: AdminOrderDetail): boolean {
  return (
    detail.paymentMethod === "COD" &&
    detail.orderStatus === "CONFIRMED" &&
    detail.fulfillmentStatus === "DELIVERED" &&
    detail.paymentStatus !== "PAID"
  );
}

function formatAddress(shipping: AdminOrderDetail["shipping"]): string {
  const addr = shipping.address;
  return [addr.line1, addr.ward, addr.district, addr.province].filter(Boolean).join(", ");
}

function formatEventDetails(details: Record<string, unknown>): string {
  const parts: string[] = [];
  if (details.from && details.to) {
    parts.push(`${String(details.from)} → ${String(details.to)}`);
  }
  if (details.receivedAmount !== undefined) {
    parts.push(`Số tiền: ${formatVndAmount(String(details.receivedAmount))}`);
  }
  if (details.note) {
    parts.push(`Ghi chú: ${String(details.note)}`);
  }
  if (details.source) {
    parts.push(`Nguồn: ${String(details.source)}`);
  }
  return parts.join(" · ");
}

export function OrderDetailModal({
  orderNumber,
  session,
  onClose,
  onMutated,
}: {
  orderNumber: string;
  session: AdminSessionContext;
  onClose: () => void;
  onMutated: () => void;
}) {
  const { push } = useToast();
  const canMutateOrder =
    session.roles.includes("ADMIN") || session.roles.includes("OPERATIONS");
  const canReconcileCod =
    session.roles.includes("ADMIN") || session.roles.includes("OPERATIONS");

  const [detail, setDetail] = useState<AdminOrderDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [confirmCancelOpen, setConfirmCancelOpen] = useState(false);

  const [codOpen, setCodOpen] = useState(false);
  const [codAmount, setCodAmount] = useState("");
  const [codNote, setCodNote] = useState("");
  const [codKey] = useState(() =>
    typeof crypto !== "undefined" && crypto.randomUUID
      ? crypto.randomUUID()
      : `cod-${Date.now()}`
  );

  const loadDetail = async (targetNumber: string) => {
    setLoading(true);
    setError(null);
    try {
      const data = await adminOrderApi.detail(targetNumber);
      setDetail(data);
      setCodAmount(String(Math.round(Number(data.total))));
    } catch (err) {
      setError(err instanceof AdminApiError ? err.message : "Không thể tải chi tiết đơn hàng.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    adminOrderApi
      .detail(orderNumber)
      .then((data) => {
        if (!active) return;
        setDetail(data);
        setCodAmount(String(Math.round(Number(data.total))));
        setError(null);
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err instanceof AdminApiError ? err.message : "Không thể tải chi tiết đơn hàng."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [orderNumber]);

  const fulfillmentAction = detail ? buildFulfillmentAction(detail) : null;
  const showCancel = detail ? canMutateOrder && canCancelOrder(detail) : false;
  const showCod = detail ? canReconcileCod && canReconcileOrder(detail) : false;

  const handleFulfillment = async (target: FulfillmentTargetStatus, label: string) => {
    if (!detail) return;
    setBusyAction(target);
    try {
      const updated = await adminOrderApi.updateFulfillment(detail.orderNumber, target);
      setDetail(updated);
      push(`Đã cập nhật trạng thái: ${label}.`, "success");
      onMutated();
    } catch (err) {
      push(err instanceof AdminApiError ? err.message : "Không thể cập nhật giao hàng.", "error");
    } finally {
      setBusyAction(null);
    }
  };

  const handleCancelConfirm = async () => {
    if (!detail) return;
    setBusyAction("CANCEL");
    try {
      const updated = await adminOrderApi.cancel(detail.orderNumber);
      setDetail(updated);
      setConfirmCancelOpen(false);
      push(`Đã hủy đơn hàng ${detail.orderNumber}.`, "success");
      onMutated();
    } catch (err) {
      push(err instanceof AdminApiError ? err.message : "Không thể hủy đơn hàng.", "error");
    } finally {
      setBusyAction(null);
    }
  };

  const handleCodSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!detail) return;
    const amount = Number(codAmount);
    if (!Number.isFinite(amount) || amount < 0) {
      push("Vui lòng nhập số tiền thực thu hợp lệ.", "error");
      return;
    }
    if (!codNote.trim()) {
      push("Vui lòng nhập ghi chú đối soát COD.", "error");
      return;
    }
    setBusyAction("COD");
    try {
      const updated = await adminOrderApi.reconcileCod(
        detail.orderNumber,
        { receivedAmount: amount, note: codNote.trim() },
        codKey || `cod-${Date.now()}`
      );
      setDetail(updated);
      setCodOpen(false);
      setCodNote("");
      push(`Đã đối soát COD cho đơn ${detail.orderNumber}.`, "success");
      onMutated();
    } catch (err) {
      push(err instanceof AdminApiError ? err.message : "Không thể đối soát COD.", "error");
    } finally {
      setBusyAction(null);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="order-detail-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
    >
      <div className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-lg border border-[#e5e2dc] bg-white p-6 shadow-xl">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#e5e2dc] pb-4">
          <div>
            <h2 id="order-detail-title" className="text-lg font-bold text-[#18181b]">
              Chi tiết đơn hàng {orderNumber}
            </h2>
            {detail ? (
              <p className="mt-1 text-xs text-[#71717a]">
                Tạo lúc: {formatVietnamTime(detail.createdAt)} · Hạn giữ chỗ:{" "}
                {formatVietnamTime(detail.reservationExpiresAt)}
              </p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md border border-[#e5e2dc] bg-white px-3 py-1.5 text-sm font-medium text-[#18181b] hover:bg-stone-50"
          >
            Đóng
          </button>
        </div>

        <div className="mt-4">
          {loading ? (
            <LoadingState message="Đang tải chi tiết đơn hàng..." />
          ) : error ? (
            <ErrorState
              title="Không thể tải chi tiết đơn hàng"
              message={error}
              onRetry={() => void loadDetail(orderNumber)}
            />
          ) : detail ? (
            <div className="space-y-6">
              {/* Three independent statuses */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="rounded-md border border-[#e5e2dc] bg-[#faf8f5] p-3">
                  <div className="text-xs font-medium text-[#71717a]">Trạng thái đơn hàng</div>
                  <div className="mt-1.5">
                    <OrderStatusBadge status={detail.orderStatus} />
                  </div>
                </div>
                <div className="rounded-md border border-[#e5e2dc] bg-[#faf8f5] p-3">
                  <div className="text-xs font-medium text-[#71717a]">Trạng thái giao hàng</div>
                  <div className="mt-1.5">
                    <FulfillmentStatusBadge status={detail.fulfillmentStatus} />
                  </div>
                </div>
                <div className="rounded-md border border-[#e5e2dc] bg-[#faf8f5] p-3">
                  <div className="text-xs font-medium text-[#71717a]">
                    Thanh toán ({PAYMENT_METHOD_LABELS[detail.paymentMethod] ?? detail.paymentMethod})
                  </div>
                  <div className="mt-1.5">
                    <PaymentStatusBadge status={detail.paymentStatus} />
                  </div>
                </div>
              </div>

              {/* Action buttons (only shown when valid for both status and RBAC) */}
              {(canMutateOrder && (fulfillmentAction || showCancel)) || showCod ? (
                <div className="flex flex-wrap items-center gap-2 rounded-md border border-[#e5e2dc] bg-stone-50 p-3">
                  {canMutateOrder && fulfillmentAction ? (
                    <button
                      type="button"
                      disabled={busyAction !== null}
                      onClick={() =>
                        void handleFulfillment(fulfillmentAction.target, fulfillmentAction.label)
                      }
                      className="rounded-md bg-[#7c4d2b] px-4 py-2 text-sm font-medium text-white hover:bg-[#633c20] disabled:opacity-60"
                    >
                      {busyAction === fulfillmentAction.target
                        ? "Đang cập nhật..."
                        : fulfillmentAction.label}
                    </button>
                  ) : null}

                  {showCod ? (
                    <button
                      type="button"
                      disabled={busyAction !== null}
                      onClick={() => setCodOpen((prev) => !prev)}
                      className="rounded-md border border-emerald-700 bg-emerald-700 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-800 disabled:opacity-60"
                    >
                      Đối soát COD
                    </button>
                  ) : null}

                  {showCancel ? (
                    <button
                      type="button"
                      disabled={busyAction !== null}
                      onClick={() => setConfirmCancelOpen(true)}
                      className="ml-auto rounded-md border border-red-300 bg-white px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-50 disabled:opacity-60"
                    >
                      Hủy đơn
                    </button>
                  ) : null}
                </div>
              ) : null}

              {/* COD Reconciliation Form */}
              {showCod && codOpen ? (
                <form
                  onSubmit={(e) => void handleCodSubmit(e)}
                  className="space-y-3 rounded-md border border-emerald-200 bg-emerald-50/50 p-4"
                >
                  <div className="text-sm font-bold text-[#18181b]">
                    Xác nhận đối soát thu tiền mặt COD
                  </div>
                  <p className="text-xs text-[#71717a]">
                    Tổng tiền đơn hàng cần thu:{" "}
                    <span className="font-semibold text-[#18181b]">
                      {formatVndAmount(detail.total)}
                    </span>
                    . Giao hàng thành công không tự động đánh dấu đã thanh toán.
                  </p>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="cod-received-amount"
                        className="mb-1 block text-xs font-medium text-[#18181b]"
                      >
                        Số tiền thực thu (VND)
                      </label>
                      <input
                        id="cod-received-amount"
                        type="number"
                        min={0}
                        step={1}
                        required
                        value={codAmount}
                        onChange={(e) => setCodAmount(e.target.value)}
                        className="w-full rounded-md border border-[#e5e2dc] bg-white px-3 py-2 text-sm text-[#18181b]"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="cod-note"
                        className="mb-1 block text-xs font-medium text-[#18181b]"
                      >
                        Ghi chú đối soát
                      </label>
                      <input
                        id="cod-note"
                        type="text"
                        required
                        maxLength={500}
                        placeholder="Ví dụ: Đã thu đủ tiền mặt từ shipper"
                        value={codNote}
                        onChange={(e) => setCodNote(e.target.value)}
                        className="w-full rounded-md border border-[#e5e2dc] bg-white px-3 py-2 text-sm text-[#18181b]"
                      />
                    </div>
                  </div>
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setCodOpen(false)}
                      disabled={busyAction === "COD"}
                      className="rounded-md border border-[#e5e2dc] bg-white px-3 py-1.5 text-xs font-medium text-[#18181b] hover:bg-stone-50"
                    >
                      Đóng
                    </button>
                    <button
                      type="submit"
                      disabled={busyAction === "COD"}
                      className="rounded-md bg-emerald-700 px-4 py-1.5 text-xs font-medium text-white hover:bg-emerald-800 disabled:opacity-60"
                    >
                      {busyAction === "COD" ? "Đang xác nhận..." : "Xác nhận đã thu COD"}
                    </button>
                  </div>
                </form>
              ) : null}

              {/* Shipping info (RBAC-audited PII) */}
              <div className="rounded-md border border-[#e5e2dc] p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-[#18181b]">Thông tin giao hàng</h3>
                  <span className="rounded bg-stone-100 px-2 py-0.5 text-[11px] text-[#71717a]">
                    Truy cập PII đã được ghi nhận kiểm toán
                  </span>
                </div>
                <dl className="mt-3 grid grid-cols-1 gap-2 text-sm sm:grid-cols-2">
                  <div>
                    <dt className="text-xs text-[#71717a]">Người nhận</dt>
                    <dd className="font-medium text-[#18181b]">{detail.shipping.fullName}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#71717a]">Số điện thoại</dt>
                    <dd className="font-medium text-[#18181b]">{detail.shipping.phone}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#71717a]">Email</dt>
                    <dd className="font-medium text-[#18181b]">{detail.shipping.email}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#71717a]">Địa chỉ</dt>
                    <dd className="font-medium text-[#18181b]">
                      {formatAddress(detail.shipping) || "—"}
                    </dd>
                  </div>
                  {detail.shipping.note ? (
                    <div className="sm:col-span-2">
                      <dt className="text-xs text-[#71717a]">Ghi chú giao hàng</dt>
                      <dd className="font-medium text-[#18181b]">{detail.shipping.note}</dd>
                    </div>
                  ) : null}
                </dl>
              </div>

              {/* Order items snapshot */}
              <div className="rounded-md border border-[#e5e2dc] p-4">
                <h3 className="mb-3 text-sm font-bold text-[#18181b]">Sản phẩm trong đơn</h3>
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#e5e2dc] bg-[#fafaf9] text-[#71717a]">
                        <th className="px-3 py-2">SKU</th>
                        <th className="px-3 py-2">Sản phẩm</th>
                        <th className="px-3 py-2 text-right">SL</th>
                        <th className="px-3 py-2 text-right">Đơn giá</th>
                        <th className="px-3 py-2 text-right">Thành tiền</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#e5e2dc]">
                      {detail.items.map((item) => (
                        <tr key={item.skuId}>
                          <td className="px-3 py-2 font-mono text-[#71717a]">{item.skuCode}</td>
                          <td className="px-3 py-2">
                            <div className="font-medium text-[#18181b]">{item.productName}</div>
                            {item.variant ? (
                              <div className="text-[11px] text-[#71717a]">{item.variant}</div>
                            ) : null}
                          </td>
                          <td className="px-3 py-2 text-right">{item.quantity}</td>
                          <td className="px-3 py-2 text-right">
                            {formatVndAmount(item.unitPrice)}
                          </td>
                          <td className="px-3 py-2 text-right font-semibold">
                            {formatVndAmount(item.subtotal)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="mt-3 flex flex-col items-end gap-1 border-t border-[#e5e2dc] pt-3 text-xs">
                  <div className="flex w-56 justify-between text-[#71717a]">
                    <span>Tạm tính</span>
                    <span>{formatVndAmount(detail.subtotal)}</span>
                  </div>
                  <div className="flex w-56 justify-between text-[#71717a]">
                    <span>Phí vận chuyển</span>
                    <span>{formatVndAmount(detail.shippingFee)}</span>
                  </div>
                  <div className="flex w-56 justify-between text-sm font-bold text-[#18181b]">
                    <span>Tổng cộng</span>
                    <span>{formatVndAmount(detail.total)}</span>
                  </div>
                </div>
              </div>

              {/* Status change history */}
              <div className="rounded-md border border-[#e5e2dc] p-4">
                <h3 className="mb-3 text-sm font-bold text-[#18181b]">
                  Lịch sử thay đổi trạng thái
                </h3>
                {detail.events.length === 0 ? (
                  <p className="text-xs text-[#71717a]">Chưa có sự kiện thay đổi trạng thái.</p>
                ) : (
                  <ol className="space-y-2.5">
                    {detail.events.map((ev, idx) => {
                      const extra = formatEventDetails(ev.details ?? {});
                      return (
                        <li
                          key={`${ev.eventType}-${ev.createdAt}-${idx}`}
                          className="flex flex-wrap items-baseline justify-between gap-2 border-l-2 border-[#7c4d2b] pl-3 text-xs"
                        >
                          <div>
                            <span className="font-semibold text-[#18181b]">
                              {EVENT_TYPE_LABELS[ev.eventType] ?? ev.eventType}
                            </span>
                            {extra ? (
                              <span className="ml-2 text-[#71717a]">{extra}</span>
                            ) : null}
                          </div>
                          <span className="font-mono text-[11px] text-[#71717a]">
                            {formatVietnamTime(ev.createdAt)}
                          </span>
                        </li>
                      );
                    })}
                  </ol>
                )}
              </div>
            </div>
          ) : null}
        </div>

        <ConfirmDialog
          open={confirmCancelOpen}
          title="Xác nhận hủy đơn hàng"
          message={`Bạn có chắc chắn muốn hủy đơn hàng ${detail?.orderNumber ?? ""}? Tồn kho giữ chỗ còn hiệu lực (nếu có) sẽ được hoàn trả.`}
          confirmLabel="Xác nhận hủy đơn"
          cancelLabel="Quay lại"
          busy={busyAction === "CANCEL"}
          onConfirm={() => void handleCancelConfirm()}
          onCancel={() => setConfirmCancelOpen(false)}
        />
      </div>
    </div>
  );
}
