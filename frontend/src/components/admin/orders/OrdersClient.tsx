"use client";

import React, { useCallback, useEffect, useState } from "react";
import { DataTable, type Column } from "@/components/admin/DataTable";
import { EmptyState } from "@/components/admin/EmptyState";
import { ErrorState } from "@/components/admin/ErrorState";
import { FilterBar } from "@/components/admin/FilterBar";
import { LoadingState } from "@/components/admin/LoadingState";
import { PageHeader } from "@/components/admin/PageHeader";
import { Pagination } from "@/components/admin/Pagination";
import { SearchInput } from "@/components/admin/SearchInput";
import { AdminApiError, type AdminSessionContext } from "@/lib/admin-api";
import { adminOrderApi, type AdminOrderSummary } from "@/lib/admin-order-api";
import { OrderDetailModal } from "./OrderDetailModal";
import {
  formatVietnamTime,
  formatVndAmount,
  FulfillmentStatusBadge,
  OrderStatusBadge,
  PAYMENT_METHOD_LABELS,
  PaymentStatusBadge,
} from "./OrderStatusBadges";

const ALLOWED_READ_ROLES = new Set([
  "ADMIN",
  "OPERATIONS",
  "WAREHOUSE",
  "CUSTOMER_SERVICE",
]);

export function OrdersClient({ session }: { session: AdminSessionContext }) {
  const canRead = session.roles.some((r) => ALLOWED_READ_ROLES.has(r));

  const [queryInput, setQueryInput] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [orderStatus, setOrderStatus] = useState("");
  const [fulfillmentStatus, setFulfillmentStatus] = useState("");
  const [page, setPage] = useState(0);

  const [items, setItems] = useState<AdminOrderSummary[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(canRead);
  const [error, setError] = useState<string | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<string | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(queryInput);
      setPage(0);
    }, 250);
    return () => clearTimeout(timer);
  }, [queryInput]);

  const [refreshTick, setRefreshTick] = useState(0);

  const loadOrders = useCallback(() => {
    setLoading(true);
    setError(null);
    setRefreshTick((t) => t + 1);
  }, []);

  useEffect(() => {
    if (!canRead) return;
    let active = true;
    adminOrderApi
      .list({
        q: debouncedQuery || undefined,
        status: orderStatus || undefined,
        fulfillmentStatus: fulfillmentStatus || undefined,
        page,
        pageSize: 20,
      })
      .then((res) => {
        if (!active) return;
        setItems(res.items);
        setTotal(res.total);
        setTotalPages(Math.max(1, res.totalPages));
        setError(null);
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err instanceof AdminApiError ? err.message : "Không thể tải danh sách đơn hàng."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [canRead, debouncedQuery, orderStatus, fulfillmentStatus, page, refreshTick]);

  if (!canRead) {
    return (
      <ErrorState
        title="Không có quyền truy cập"
        message="Vai trò hiện tại không được phép xem danh sách đơn hàng."
      />
    );
  }

  const columns: Column<AdminOrderSummary>[] = [
    {
      key: "orderNumber",
      header: "Mã đơn hàng",
      render: (row) => (
        <button
          type="button"
          onClick={() => setSelectedOrder(row.orderNumber)}
          className="font-mono text-xs font-semibold text-[#7c4d2b] hover:underline"
        >
          {row.orderNumber}
        </button>
      ),
    },
    {
      key: "orderStatus",
      header: "Trạng thái đơn",
      render: (row) => <OrderStatusBadge status={row.orderStatus} />,
    },
    {
      key: "fulfillmentStatus",
      header: "Giao hàng",
      render: (row) => <FulfillmentStatusBadge status={row.fulfillmentStatus} />,
    },
    {
      key: "paymentStatus",
      header: "Thanh toán",
      render: (row) => (
        <div className="flex flex-wrap items-center gap-1.5">
          <PaymentStatusBadge status={row.paymentStatus} />
          <span className="rounded bg-stone-100 px-1.5 py-0.5 text-[11px] font-medium text-[#71717a]">
            {PAYMENT_METHOD_LABELS[row.paymentMethod] ?? row.paymentMethod}
          </span>
        </div>
      ),
    },
    {
      key: "total",
      header: "Tổng tiền",
      render: (row) => (
        <span className="font-semibold text-[#18181b]">{formatVndAmount(row.total)}</span>
      ),
    },
    {
      key: "createdAt",
      header: "Ngày tạo",
      render: (row) => (
        <span className="whitespace-nowrap text-xs text-[#71717a]">
          {formatVietnamTime(row.createdAt)}
        </span>
      ),
    },
    {
      key: "actions",
      header: "Thao tác",
      render: (row) => (
        <button
          type="button"
          onClick={() => setSelectedOrder(row.orderNumber)}
          className="rounded-md border border-[#e5e2dc] bg-white px-3 py-1.5 text-xs font-medium text-[#18181b] hover:bg-stone-50"
        >
          Chi tiết
        </button>
      ),
    },
  ];

  const hasFilters = Boolean(queryInput || orderStatus || fulfillmentStatus);

  return (
    <div className="space-y-4">
      <PageHeader
        title="Quản lý đơn hàng"
        description={`Tổng ${total} đơn hàng · Tách biệt trạng thái đơn, giao hàng và thanh toán.`}
        actions={
          <button
            type="button"
            onClick={() => void loadOrders()}
            className="rounded-md border border-[#e5e2dc] bg-white px-3 py-2 text-sm font-medium text-[#18181b] hover:bg-stone-50"
          >
            Làm mới
          </button>
        }
      />

      <FilterBar>
        <SearchInput
          value={queryInput}
          onChange={setQueryInput}
          placeholder="Tìm theo mã đơn (VD: MG-...)"
          ariaLabel="Tìm kiếm theo mã đơn hàng"
        />

        <select
          aria-label="Lọc theo trạng thái đơn"
          value={orderStatus}
          onChange={(e) => {
            setOrderStatus(e.target.value);
            setPage(0);
          }}
          className="rounded-md border border-[#e5e2dc] bg-white px-3 py-2 text-sm text-[#18181b] focus:border-[#7c4d2b] focus:outline-none"
        >
          <option value="">Tất cả trạng thái đơn</option>
          <option value="PENDING_PAYMENT">Chờ thanh toán</option>
          <option value="CONFIRMED">Đã xác nhận</option>
          <option value="CANCELLED">Đã hủy</option>
          <option value="EXPIRED">Hết hạn</option>
        </select>

        <select
          aria-label="Lọc theo trạng thái giao hàng"
          value={fulfillmentStatus}
          onChange={(e) => {
            setFulfillmentStatus(e.target.value);
            setPage(0);
          }}
          className="rounded-md border border-[#e5e2dc] bg-white px-3 py-2 text-sm text-[#18181b] focus:border-[#7c4d2b] focus:outline-none"
        >
          <option value="">Tất cả giao hàng</option>
          <option value="UNFULFILLED">Chưa xử lý</option>
          <option value="PREPARING">Đang chuẩn bị</option>
          <option value="SHIPPING">Đang giao</option>
          <option value="DELIVERED">Đã giao</option>
          <option value="CANCELLED">Đã hủy</option>
        </select>

        {hasFilters ? (
          <button
            type="button"
            onClick={() => {
              setQueryInput("");
              setDebouncedQuery("");
              setOrderStatus("");
              setFulfillmentStatus("");
              setPage(0);
            }}
            className="rounded-md border border-[#e5e2dc] bg-stone-50 px-3 py-2 text-xs font-medium text-[#71717a] hover:text-[#18181b]"
          >
            Xóa bộ lọc
          </button>
        ) : null}
      </FilterBar>

      {loading ? (
        <LoadingState message="Đang tải danh sách đơn hàng..." />
      ) : error ? (
        <ErrorState
          title="Không thể tải đơn hàng"
          message={error}
          onRetry={() => void loadOrders()}
        />
      ) : items.length === 0 ? (
        <EmptyState
          title="Không có đơn hàng phù hợp"
          description="Thử thay đổi từ khóa tìm kiếm hoặc bộ lọc trạng thái."
        />
      ) : (
        <>
          <DataTable columns={columns} rows={items} rowKey={(r) => r.orderNumber} />
          <Pagination
            page={page + 1}
            totalPages={totalPages}
            onPageChange={(next) => setPage(next - 1)}
          />
        </>
      )}

      {selectedOrder ? (
        <OrderDetailModal
          key={selectedOrder}
          orderNumber={selectedOrder}
          session={session}
          onClose={() => setSelectedOrder(null)}
          onMutated={loadOrders}
        />
      ) : null}
    </div>
  );
}
