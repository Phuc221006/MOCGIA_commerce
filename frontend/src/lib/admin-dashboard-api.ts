import { adminRequest } from "./admin-api";

export type DashboardPeriod = {
  from: string;
  to: string;
  timezone: string;
};

export type AmountMetric = {
  amount: number | null;
  currency: string;
  supported: boolean;
  reason: string | null;
};

export type CountMetric = {
  count: number;
  supported: boolean;
  reason: string | null;
};

export type DashboardSummary = {
  period: DashboardPeriod;
  orderedGmv: AmountMetric;
  capturedRealMoney: AmountMetric;
  outstandingCod: AmountMetric;
  simulatedPaid: AmountMetric;
  orderCount: CountMetric;
  averageOrderValue: AmountMetric;
  publishedProductCount: CountMetric;
};

export type SalesPoint = {
  date: string;
  orderedGmv: number;
  simulatedPaid: number;
  orderCount: number;
};

export type SalesTrend = {
  period: DashboardPeriod;
  points: SalesPoint[];
};

export type StatusCount = {
  status: string;
  count: number;
};

export type OrderStatusDistribution = {
  period: DashboardPeriod;
  statuses: StatusCount[];
};

export type TopProduct = {
  productId: string;
  productName: string;
  units: number;
  orderedGmv: number;
};

export type RecentOrder = {
  orderNumber: string;
  orderStatus: string;
  paymentStatus: string;
  paymentMethod: string;
  total: number;
  currency: string;
  createdAt: string;
};

export type InventoryAlert = {
  skuId: string;
  productId: string;
  skuCode: string;
  productName: string;
  fulfillmentType: string;
  availableToPromise: number;
};

export function formatVnd(amount: number | null | undefined, currency = "VND"): string {
  if (amount === null || amount === undefined || Number.isNaN(amount)) return "—";
  const formatted = Math.round(amount).toLocaleString("vi-VN");
  return currency === "VND" ? `${formatted} ₫` : `${formatted} ${currency}`;
}

function buildDateQuery(from?: string, to?: string, extra?: Record<string, string | number>): string {
  const qs = new URLSearchParams();
  if (from) qs.set("from", from);
  if (to) qs.set("to", to);
  if (extra) {
    for (const [k, v] of Object.entries(extra)) {
      qs.set(k, String(v));
    }
  }
  const str = qs.toString();
  return str ? `?${str}` : "";
}

export const adminDashboardApi = {
  getSummary(from?: string, to?: string): Promise<DashboardSummary> {
    return adminRequest<DashboardSummary>(`/dashboard/summary${buildDateQuery(from, to)}`, { method: "GET" });
  },

  getSalesTrend(from?: string, to?: string): Promise<SalesTrend> {
    return adminRequest<SalesTrend>(`/dashboard/sales-trend${buildDateQuery(from, to)}`, { method: "GET" });
  },

  getOrderStatus(from?: string, to?: string): Promise<OrderStatusDistribution> {
    return adminRequest<OrderStatusDistribution>(`/dashboard/order-status${buildDateQuery(from, to)}`, { method: "GET" });
  },

  getTopProducts(from?: string, to?: string, limit = 10): Promise<TopProduct[]> {
    return adminRequest<TopProduct[]>(`/dashboard/top-products${buildDateQuery(from, to, { limit })}`, { method: "GET" });
  },

  getRecentOrders(limit = 20): Promise<RecentOrder[]> {
    return adminRequest<RecentOrder[]>(`/dashboard/recent-orders?limit=${limit}`, { method: "GET" });
  },

  getInventoryAlerts(limit = 50): Promise<InventoryAlert[]> {
    return adminRequest<InventoryAlert[]>(`/dashboard/inventory-alerts?limit=${limit}`, { method: "GET" });
  },
};
