import { adminRequest } from "./admin-api";

export type InventoryBalance = {
  skuId: string;
  warehouseId: string;
  skuCode: string;
  productName: string;
  onHand: number;
  reserved: number;
  blocked: number;
  availableToPromise: number;
  version: number;
  updatedAt: string;
};

export type InventoryBalancePage = {
  items: InventoryBalance[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
};

export type InventorySummary = {
  skuCount: number;
  warehouseCount: number;
  onHand: number;
  reserved: number;
  blocked: number;
  availableToPromise: number;
  lowStockCount: number;
};

export type InventoryTransaction = {
  id: string;
  operationType: string;
  skuId: string;
  warehouseId: string;
  quantityDelta: number;
  onHandBefore: number;
  onHandAfter: number;
  reservedAfter: number;
  blockedAfter: number;
  availableToPromiseAfter: number;
  reason: string;
  actorUserId: string;
  adjustmentRequestId: string | null;
  idempotencyKey: string;
  correlationId: string;
  createdAt: string;
};

export type InventoryAdjustmentRequest = {
  id: string;
  skuId: string;
  warehouseId: string;
  quantityDelta: number;
  reason: string;
  estimatedValueVnd: number | null;
  valuationBasis: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
  requestedBy: string;
  approvedBy: string | null;
  idempotencyKey: string;
  correlationId: string;
  createdAt: string;
  decidedAt: string | null;
};

export const adminInventoryApi = {
  getSummary: () => adminRequest<InventorySummary>("/inventory/summary"),

  getBalances: (params: {
    warehouseId?: string;
    skuId?: string;
    lowStock?: boolean;
    page?: number;
    pageSize?: number;
  }) => {
    const sp = new URLSearchParams();
    if (params.warehouseId) sp.set("warehouseId", params.warehouseId);
    if (params.skuId) sp.set("skuId", params.skuId);
    if (params.lowStock) sp.set("lowStock", "true");
    sp.set("page", String(params.page ?? 0));
    sp.set("pageSize", String(params.pageSize ?? 20));
    return adminRequest<InventoryBalancePage>(`/inventory/balances?${sp.toString()}`);
  },

  getTransactions: (params?: { warehouseId?: string; skuId?: string; limit?: number }) => {
    const sp = new URLSearchParams();
    if (params?.warehouseId) sp.set("warehouseId", params.warehouseId);
    if (params?.skuId) sp.set("skuId", params.skuId);
    sp.set("limit", String(params?.limit ?? 50));
    return adminRequest<InventoryTransaction[]>(`/inventory/transactions?${sp.toString()}`);
  },

  getAdjustments: (params?: { status?: string; limit?: number }) => {
    const sp = new URLSearchParams();
    if (params?.status) sp.set("status", params.status);
    sp.set("limit", String(params?.limit ?? 50));
    return adminRequest<InventoryAdjustmentRequest[]>(`/inventory/adjustments?${sp.toString()}`);
  },

  receive: (
    body: { skuId: string; warehouseId: string; quantity: number; reason: string },
    idempotencyKey: string
  ) =>
    adminRequest<InventoryTransaction>("/inventory/receipts", {
      method: "POST",
      body: JSON.stringify(body),
      headers: { "Idempotency-Key": idempotencyKey },
    }),

  issue: (
    body: { skuId: string; warehouseId: string; quantity: number; reason: string },
    idempotencyKey: string
  ) =>
    adminRequest<InventoryTransaction>("/inventory/issues", {
      method: "POST",
      body: JSON.stringify(body),
      headers: { "Idempotency-Key": idempotencyKey },
    }),

  requestAdjustment: (
    body: { skuId: string; warehouseId: string; quantityDelta: number; reason: string },
    idempotencyKey: string
  ) =>
    adminRequest<InventoryAdjustmentRequest>("/inventory/adjustments", {
      method: "POST",
      body: JSON.stringify(body),
      headers: { "Idempotency-Key": idempotencyKey },
    }),

  approveAdjustment: (id: string) =>
    adminRequest<InventoryAdjustmentRequest>(`/inventory/adjustments/${id}/approve`, {
      method: "POST",
    }),

  rejectAdjustment: (id: string) =>
    adminRequest<InventoryAdjustmentRequest>(`/inventory/adjustments/${id}/reject`, {
      method: "POST",
    }),
};
