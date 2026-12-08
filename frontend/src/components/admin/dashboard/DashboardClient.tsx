"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { ErrorState } from "@/components/admin/ErrorState";
import { PageHeader } from "@/components/admin/PageHeader";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { ROLE_LABELS } from "@/components/admin/types";
import { AdminApiError, type AdminSessionContext } from "@/lib/admin-api";
import {
  adminDashboardApi,
  formatVnd,
  type AmountMetric,
  type CountMetric,
  type DashboardSummary,
  type InventoryAlert,
  type OrderStatusDistribution,
  type RecentOrder,
  type SalesTrend,
  type TopProduct,
} from "@/lib/admin-dashboard-api";
import { InventoryAlertsTable, RecentOrdersTable, TopProductsTable } from "./DashboardTables";
import { OrderStatusChart } from "./OrderStatusChart";
import { SalesTrendChart } from "./SalesTrendChart";

function vnDateIso(offsetDays = 0): string {
  const now = new Date();
  now.setUTCDate(now.getUTCDate() + offsetDays);
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Ho_Chi_Minh",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

function daysBetween(fromIso: string, toIso: string): number {
  const start = Date.parse(`${fromIso}T00:00:00Z`);
  const end = Date.parse(`${toIso}T00:00:00Z`);
  return Math.round((end - start) / 86400000) + 1;
}

function errMsg(err: unknown, fallback: string): string {
  if (err instanceof AdminApiError) return err.message;
  return err instanceof Error ? err.message : fallback;
}

function KpiAmountCard({
  title,
  metric,
  subtitle,
  loading,
  simulator = false,
}: {
  title: string;
  metric?: AmountMetric;
  subtitle: string;
  loading: boolean;
  simulator?: boolean;
}) {
  return (
    <div
      className={`rounded-lg border p-4 ${
        simulator
          ? "border-dashed border-amber-300 bg-amber-50/40"
          : "border-[#e5e2dc] bg-white"
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="text-xs font-medium text-[#71717a]">{title}</div>
        {simulator ? <StatusBadge label="Mô phỏng Demo" variant="amber" /> : null}
      </div>
      {loading ? (
        <div className="mt-3 h-7 w-32 animate-pulse rounded bg-stone-100" aria-busy="true" />
      ) : !metric ? (
        <div className="mt-2 text-base font-semibold text-[#71717a]">Không khả dụng</div>
      ) : !metric.supported ? (
        <div className="mt-2 space-y-1">
          <StatusBadge label="Chưa hỗ trợ" variant="amber" />
          <p className="text-xs text-[#71717a]">{metric.reason ?? "Chưa có nguồn dữ liệu thực tế."}</p>
        </div>
      ) : (
        <>
          <div className="mt-2 text-xl font-bold text-[#18181b]">
            {formatVnd(metric.amount, metric.currency)}
          </div>
          <div className="mt-1 text-xs text-[#71717a]">{subtitle}</div>
        </>
      )}
    </div>
  );
}

function KpiCountCard({
  title,
  metric,
  subtitle,
  loading,
}: {
  title: string;
  metric?: CountMetric;
  subtitle: string;
  loading: boolean;
}) {
  return (
    <div className="rounded-lg border border-[#e5e2dc] bg-white p-4">
      <div className="text-xs font-medium text-[#71717a]">{title}</div>
      {loading ? (
        <div className="mt-3 h-7 w-20 animate-pulse rounded bg-stone-100" aria-busy="true" />
      ) : !metric || !metric.supported ? (
        <div className="mt-2">
          <StatusBadge label="Chưa hỗ trợ" variant="amber" />
        </div>
      ) : (
        <>
          <div className="mt-2 text-xl font-bold text-[#18181b]">
            {metric.count.toLocaleString("vi-VN")}
          </div>
          <div className="mt-1 text-xs text-[#71717a]">{subtitle}</div>
        </>
      )}
    </div>
  );
}

export function DashboardClient({ session }: { session: AdminSessionContext }) {
  const canReadBusiness = session.roles.includes("ADMIN") || session.roles.includes("OPERATIONS");
  const canReadOrders =
    canReadBusiness || session.roles.includes("WAREHOUSE") || session.roles.includes("CUSTOMER_SERVICE");
  const canReadInventory = canReadBusiness || session.roles.includes("WAREHOUSE");
  const canReadCatalog = session.permissions.includes("admin:catalog:read");

  const defaultTo = vnDateIso(0);
  const defaultFrom = vnDateIso(-29);

  const [draftFrom, setDraftFrom] = useState(defaultFrom);
  const [draftTo, setDraftTo] = useState(defaultTo);
  const [appliedRange, setAppliedRange] = useState({ from: defaultFrom, to: defaultTo });
  const [rangeError, setRangeError] = useState<string | null>(null);

  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [summaryLoading, setSummaryLoading] = useState(canReadBusiness);
  const [summaryError, setSummaryError] = useState<string | null>(null);

  const [trend, setTrend] = useState<SalesTrend | null>(null);
  const [trendLoading, setTrendLoading] = useState(canReadBusiness);
  const [trendError, setTrendError] = useState<string | null>(null);

  const [orderStatus, setOrderStatus] = useState<OrderStatusDistribution | null>(null);
  const [statusLoading, setStatusLoading] = useState(canReadOrders);
  const [statusError, setStatusError] = useState<string | null>(null);

  const [topProducts, setTopProducts] = useState<TopProduct[]>([]);
  const [topLoading, setTopLoading] = useState(canReadBusiness);
  const [topError, setTopError] = useState<string | null>(null);

  const [recentOrders, setRecentOrders] = useState<RecentOrder[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(canReadOrders);
  const [ordersError, setOrdersError] = useState<string | null>(null);

  const [alerts, setAlerts] = useState<InventoryAlert[]>([]);
  const [alertsLoading, setAlertsLoading] = useState(canReadInventory);
  const [alertsError, setAlertsError] = useState<string | null>(null);
  const businessRequest = useRef(0);
  const orderStatusRequest = useRef(0);

  const loadBusiness = useCallback(async (from: string, to: string) => {
    if (!canReadBusiness) return;
    const requestId = ++businessRequest.current;
    setSummaryLoading(true);
    setTrendLoading(true);
    setTopLoading(true);
    setSummaryError(null);
    setTrendError(null);
    setTopError(null);

    await Promise.all([
      adminDashboardApi
        .getSummary(from, to)
        .then((value) => { if (requestId === businessRequest.current) setSummary(value); })
        .catch((e) => setSummaryError(errMsg(e, "Không thể tải tổng quan doanh số.")))
        .finally(() => setSummaryLoading(false)),
      adminDashboardApi
        .getSalesTrend(from, to)
        .then((value) => { if (requestId === businessRequest.current) setTrend(value); })
        .catch((e) => setTrendError(errMsg(e, "Không thể tải xu hướng doanh số.")))
        .finally(() => setTrendLoading(false)),
      adminDashboardApi
        .getTopProducts(from, to, 10)
        .then((value) => { if (requestId === businessRequest.current) setTopProducts(value); })
        .catch((e) => setTopError(errMsg(e, "Không thể tải sản phẩm bán chạy.")))
        .finally(() => setTopLoading(false)),
    ]);
  }, [canReadBusiness]);

  const loadOrderStatus = useCallback(async (from: string, to: string) => {
    if (!canReadOrders) return;
    const requestId = ++orderStatusRequest.current;
    setStatusLoading(true);
    setStatusError(null);
    try {
      const value = await adminDashboardApi.getOrderStatus(from, to);
      if (requestId === orderStatusRequest.current) setOrderStatus(value);
    } catch (e) {
      setStatusError(errMsg(e, "Không thể tải phân bố trạng thái đơn."));
    } finally {
      setStatusLoading(false);
    }
  }, [canReadOrders]);

  const loadRecentOrders = useCallback(async () => {
    if (!canReadOrders) return;
    setOrdersLoading(true);
    setOrdersError(null);
    try {
      setRecentOrders(await adminDashboardApi.getRecentOrders(20));
    } catch (e) {
      setOrdersError(errMsg(e, "Không thể tải danh sách đơn hàng gần đây."));
    } finally {
      setOrdersLoading(false);
    }
  }, [canReadOrders]);

  const loadAlerts = useCallback(async () => {
    if (!canReadInventory) return;
    setAlertsLoading(true);
    setAlertsError(null);
    try {
      setAlerts(await adminDashboardApi.getInventoryAlerts(50));
    } catch (e) {
      setAlertsError(errMsg(e, "Không thể tải cảnh báo tồn kho."));
    } finally {
      setAlertsLoading(false);
    }
  }, [canReadInventory]);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      void loadBusiness(appliedRange.from, appliedRange.to);
      void loadOrderStatus(appliedRange.from, appliedRange.to);
    });
    return () => {
      active = false;
    };
  }, [appliedRange, loadBusiness, loadOrderStatus]);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      void loadRecentOrders();
      void loadAlerts();
    });
    return () => {
      active = false;
    };
  }, [loadRecentOrders, loadAlerts]);

  const applyRange = (from: string, to: string) => {
    setRangeError(null);
    if (!from || !to) {
      setRangeError("Vui lòng chọn đầy đủ ngày bắt đầu và ngày kết thúc.");
      return;
    }
    if (from > to) {
      setRangeError("Ngày bắt đầu không được lớn hơn ngày kết thúc.");
      return;
    }
    if (daysBetween(from, to) > 367) {
      setRangeError("Khoảng thời gian thống kê tối đa là 367 ngày.");
      return;
    }
    setDraftFrom(from);
    setDraftTo(to);
    setAppliedRange({ from, to });
  };

  const applyPreset = (days: number) => {
    const to = vnDateIso(0);
    const from = vnDateIso(-(days - 1));
    applyRange(from, to);
  };

  const applyThisMonth = () => {
    const to = vnDateIso(0);
    const from = `${to.slice(0, 8)}01`;
    applyRange(from, to);
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Dashboard tổng quan"
        description={`Xin chào ${session.user.fullName} (${session.roles.map((r) => ROLE_LABELS[r] ?? r).join(", ")}).`}
        actions={<StatusBadge label="Đã xác thực MFA" variant="green" />}
      />

      {!canReadBusiness ? (
        <div className="rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-xs text-blue-900">
          <b>Chế độ xem theo vai trò ({session.roles.map((r) => ROLE_LABELS[r] ?? r).join(", ")}):</b> Chỉ hiển thị các chỉ số vận hành được cấp quyền cho vai trò của bạn.
        </div>
      ) : null}

      <section
        aria-label="Bộ lọc khoảng thời gian"
        className="rounded-lg border border-[#e5e2dc] bg-white p-4"
      >
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-[#52525b]">Khoảng thời gian:</span>
            <button
              type="button"
              onClick={() => applyPreset(7)}
              className="rounded-md border border-[#e5e2dc] px-2.5 py-1.5 text-xs font-medium text-[#18181b] hover:bg-[#f5ede6]"
            >
              7 ngày
            </button>
            <button
              type="button"
              onClick={() => applyPreset(30)}
              className="rounded-md border border-[#e5e2dc] px-2.5 py-1.5 text-xs font-medium text-[#18181b] hover:bg-[#f5ede6]"
            >
              30 ngày
            </button>
            <button
              type="button"
              onClick={() => applyPreset(90)}
              className="rounded-md border border-[#e5e2dc] px-2.5 py-1.5 text-xs font-medium text-[#18181b] hover:bg-[#f5ede6]"
            >
              90 ngày
            </button>
            <button
              type="button"
              onClick={applyThisMonth}
              className="rounded-md border border-[#e5e2dc] px-2.5 py-1.5 text-xs font-medium text-[#18181b] hover:bg-[#f5ede6]"
            >
              Tháng này
            </button>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              applyRange(draftFrom, draftTo);
            }}
            className="flex flex-wrap items-end gap-2"
          >
            <label className="text-xs text-[#52525b]">
              <span className="mb-1 block font-medium">Từ ngày</span>
              <input
                aria-label="Từ ngày"
                type="date"
                value={draftFrom}
                onChange={(e) => setDraftFrom(e.target.value)}
                className="rounded-md border border-[#e5e2dc] px-2.5 py-1.5 text-xs text-[#18181b]"
              />
            </label>
            <label className="text-xs text-[#52525b]">
              <span className="mb-1 block font-medium">Đến ngày</span>
              <input
                aria-label="Đến ngày"
                type="date"
                value={draftTo}
                onChange={(e) => setDraftTo(e.target.value)}
                className="rounded-md border border-[#e5e2dc] px-2.5 py-1.5 text-xs text-[#18181b]"
              />
            </label>
            <button
              type="submit"
              className="rounded-md bg-[#7c4d2b] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#633c20]"
            >
              Áp dụng
            </button>
          </form>
        </div>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#71717a]">
          <span>
            Kỳ đang xem: <b>{appliedRange.from}</b> → <b>{appliedRange.to}</b> (Múi giờ: Asia/Ho_Chi_Minh)
          </span>
        </div>
        {rangeError ? (
          <p role="alert" className="mt-2 text-xs font-medium text-red-700">
            {rangeError}
          </p>
        ) : null}
      </section>

      {canReadBusiness ? (
        summaryError ? (
          <ErrorState
            title="Không thể tải chỉ số tổng quan"
            message={summaryError}
            onRetry={() => void loadBusiness(appliedRange.from, appliedRange.to)}
          />
        ) : (
          <>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <KpiAmountCard
                title="Doanh số đặt hàng (Ordered GMV)"
                metric={summary?.orderedGmv}
                subtitle="Đơn CONFIRMED trong kỳ (bao gồm COD chưa thu)"
                loading={summaryLoading}
              />
              <KpiAmountCard
                title="Tiền thực thu (Captured Real Money)"
                metric={summary?.capturedRealMoney}
                subtitle="Chỉ tính tiền thực thu đã xác minh"
                loading={summaryLoading}
              />
              <KpiAmountCard
                title="COD chưa thu (Outstanding COD)"
                metric={summary?.outstandingCod}
                subtitle="Đơn COD CONFIRMED đang ở trạng thái UNPAID"
                loading={summaryLoading}
              />
              <KpiAmountCard
                title="Thanh toán mô phỏng (Demo Simulator)"
                metric={summary?.simulatedPaid}
                subtitle="Tách biệt hoàn toàn khỏi doanh thu thực tế"
                loading={summaryLoading}
                simulator
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <KpiCountCard
                title="Đơn hàng đã xác nhận"
                metric={summary?.orderCount}
                subtitle="Tổng đơn CONFIRMED trong kỳ"
                loading={summaryLoading}
              />
              <KpiAmountCard
                title="Giá trị đơn trung bình (AOV)"
                metric={summary?.averageOrderValue}
                subtitle="Ordered GMV / Số đơn xác nhận"
                loading={summaryLoading}
              />
              <KpiCountCard
                title="Sản phẩm đang bán (PUBLISHED)"
                metric={summary?.publishedProductCount}
                subtitle="Tổng sản phẩm công khai hiện tại"
                loading={summaryLoading}
              />
            </div>
          </>
        )
      ) : null}

      <div className={`grid grid-cols-1 gap-5 ${canReadBusiness ? "xl:grid-cols-3" : ""}`}>
        {canReadBusiness ? (
          <div className="xl:col-span-2">
            <SalesTrendChart
              points={trend?.points ?? []}
              loading={trendLoading}
              error={trendError}
              onRetry={() => void loadBusiness(appliedRange.from, appliedRange.to)}
            />
          </div>
        ) : null}
        {canReadOrders ? (
          <div>
            <OrderStatusChart
              statuses={orderStatus?.statuses ?? []}
              loading={statusLoading}
              error={statusError}
              onRetry={() => void loadOrderStatus(appliedRange.from, appliedRange.to)}
            />
          </div>
        ) : null}
      </div>

      {canReadBusiness ? (
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
          <TopProductsTable
            items={topProducts}
            canReadCatalog={canReadCatalog}
            loading={topLoading}
            error={topError}
            onRetry={() => void loadBusiness(appliedRange.from, appliedRange.to)}
          />
          {canReadInventory ? (
            <InventoryAlertsTable
              items={alerts}
              canReadCatalog={canReadCatalog}
              loading={alertsLoading}
              error={alertsError}
              onRetry={() => void loadAlerts()}
            />
          ) : null}
        </div>
      ) : canReadInventory ? (
        <InventoryAlertsTable
          items={alerts}
          canReadCatalog={canReadCatalog}
          loading={alertsLoading}
          error={alertsError}
          onRetry={() => void loadAlerts()}
        />
      ) : null}

      {canReadOrders ? (
        <RecentOrdersTable
          items={recentOrders}
          loading={ordersLoading}
          error={ordersError}
          onRetry={() => void loadRecentOrders()}
        />
      ) : null}
    </div>
  );
}
