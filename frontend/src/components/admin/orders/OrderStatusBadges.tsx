"use client";

import React from "react";
import { StatusBadge } from "@/components/admin/StatusBadge";

type BadgeVariant = "green" | "amber" | "red" | "blue" | "gray";

const ORDER_STATUS_META: Record<string, { label: string; variant: BadgeVariant }> = {
  PENDING_PAYMENT: { label: "Chờ thanh toán", variant: "amber" },
  CONFIRMED: { label: "Đã xác nhận", variant: "green" },
  EXPIRED: { label: "Hết hạn", variant: "gray" },
  CANCELLED: { label: "Đã hủy", variant: "red" },
};

const FULFILLMENT_STATUS_META: Record<string, { label: string; variant: BadgeVariant }> = {
  UNFULFILLED: { label: "Chưa xử lý", variant: "gray" },
  PREPARING: { label: "Đang chuẩn bị", variant: "amber" },
  SHIPPING: { label: "Đang giao", variant: "blue" },
  DELIVERED: { label: "Đã giao", variant: "green" },
  CANCELLED: { label: "Đã hủy", variant: "red" },
};

const PAYMENT_STATUS_META: Record<string, { label: string; variant: BadgeVariant }> = {
  UNPAID: { label: "Chưa thanh toán", variant: "amber" },
  PENDING: { label: "Đang chờ", variant: "amber" },
  PAID: { label: "Đã thanh toán", variant: "green" },
  FAILED: { label: "Thất bại", variant: "red" },
  CANCELLED: { label: "Đã hủy", variant: "gray" },
};

export const PAYMENT_METHOD_LABELS: Record<string, string> = {
  COD: "COD",
  SIMULATOR: "Mô phỏng",
};

export const EVENT_TYPE_LABELS: Record<string, string> = {
  ORDER_CREATED: "Tạo đơn hàng",
  ORDER_CONFIRMED: "Xác nhận đơn hàng",
  FULFILLMENT_PREPARING: "Chuẩn bị hàng",
  FULFILLMENT_SHIPPING: "Đang giao hàng",
  FULFILLMENT_DELIVERED: "Giao thành công",
  ORDER_CANCELLED: "Hủy đơn hàng",
  COD_RECONCILED: "Đối soát COD",
  PAYMENT_CAPTURED: "Thanh toán thành công",
  PAYMENT_FAILED: "Thanh toán thất bại",
  RESERVATION_EXPIRED: "Hết hạn giữ chỗ",
};

export function OrderStatusBadge({ status }: { status: string }) {
  const meta = ORDER_STATUS_META[status] ?? { label: status, variant: "gray" as const };
  return <StatusBadge label={meta.label} variant={meta.variant} />;
}

export function FulfillmentStatusBadge({ status }: { status: string }) {
  const meta = FULFILLMENT_STATUS_META[status] ?? { label: status, variant: "gray" as const };
  return <StatusBadge label={meta.label} variant={meta.variant} />;
}

export function PaymentStatusBadge({ status }: { status: string }) {
  const meta = PAYMENT_STATUS_META[status] ?? { label: status, variant: "gray" as const };
  return <StatusBadge label={meta.label} variant={meta.variant} />;
}

export function formatVndAmount(amount: string | number | null | undefined): string {
  if (amount === null || amount === undefined || amount === "") return "—";
  const num = typeof amount === "number" ? amount : Number(amount);
  if (Number.isNaN(num)) return String(amount);
  return `${Math.round(num).toLocaleString("vi-VN")} ₫`;
}

export function formatVietnamTime(iso: string | null | undefined): string {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" });
  } catch {
    return iso;
  }
}
