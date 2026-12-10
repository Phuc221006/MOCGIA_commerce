import { adminRequest } from "./admin-api";

export type AdminOrderSummary = {
  orderNumber: string;
  orderStatus: string;
  paymentStatus: string;
  paymentMethod: string;
  fulfillmentStatus: string;
  total: string;
  currency: string;
  createdAt: string;
};

export type AdminOrderPage = {
  items: AdminOrderSummary[];
  page: number;
  size: number;
  total: number;
  totalPages: number;
};

export type AdminOrderItem = {
  skuId: string;
  skuCode: string;
  productName: string;
  variant: string | null;
  imageUrl: string | null;
  quantity: number;
  unitPrice: string;
  subtotal: string;
};

export type AdminOrderShipping = {
  fullName: string;
  phone: string;
  email: string;
  address: {
    line1: string;
    ward?: string | null;
    district?: string | null;
    province?: string | null;
  };
  note?: string | null;
};

export type AdminOrderEvent = {
  eventType: string;
  details: Record<string, unknown>;
  createdAt: string;
};

export type AdminOrderDetail = {
  orderNumber: string;
  orderStatus: string;
  paymentStatus: string;
  paymentMethod: string;
  fulfillmentStatus: string;
  items: AdminOrderItem[];
  shipping: AdminOrderShipping;
  subtotal: string;
  shippingFee: string;
  total: string;
  currency: string;
  reservationExpiresAt: string;
  createdAt: string;
  events: AdminOrderEvent[];
};

export type FulfillmentTargetStatus = "PREPARING" | "SHIPPING" | "DELIVERED";

export const adminOrderApi = {
  list: (params: {
    q?: string;
    status?: string;
    fulfillmentStatus?: string;
    page?: number;
    pageSize?: number;
  }) => {
    const sp = new URLSearchParams();
    if (params.q && params.q.trim()) sp.set("q", params.q.trim());
    if (params.status) sp.set("status", params.status);
    if (params.fulfillmentStatus) sp.set("fulfillmentStatus", params.fulfillmentStatus);
    sp.set("page", String(params.page ?? 0));
    sp.set("pageSize", String(params.pageSize ?? 20));
    return adminRequest<AdminOrderPage>(`/orders?${sp.toString()}`);
  },

  detail: (orderNumber: string) =>
    adminRequest<AdminOrderDetail>(`/orders/${encodeURIComponent(orderNumber)}`),

  updateFulfillment: (orderNumber: string, status: FulfillmentTargetStatus) =>
    adminRequest<AdminOrderDetail>(`/orders/${encodeURIComponent(orderNumber)}/fulfillment`, {
      method: "POST",
      body: JSON.stringify({ status }),
    }),

  cancel: (orderNumber: string) =>
    adminRequest<AdminOrderDetail>(`/orders/${encodeURIComponent(orderNumber)}/cancel`, {
      method: "POST",
    }),

  reconcileCod: (
    orderNumber: string,
    body: { receivedAmount: number; note: string },
    idempotencyKey: string
  ) =>
    adminRequest<AdminOrderDetail>(
      `/orders/${encodeURIComponent(orderNumber)}/cod-reconciliation`,
      {
        method: "POST",
        body: JSON.stringify(body),
        headers: { "Idempotency-Key": idempotencyKey },
      }
    ),
};
