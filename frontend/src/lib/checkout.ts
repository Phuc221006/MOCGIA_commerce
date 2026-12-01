import { cartRequest, accountRequest, type Address, type User } from "@/lib/account-api";

export type Shipping = { fullName: string; phone: string; email: string; address: { line1: string; ward: string; province: string } };
export type OrderItem = { skuId: string; skuCode: string; productName: string; variant: string | null; imageUrl: string | null; quantity: number; unitPrice: string; subtotal: string };
export type Quote = { quoteId: string; cartFingerprint: string; items: OrderItem[]; subtotal: string; shippingFee: string; total: string; currency: string; expiresAt: string; shippingLabel: string };
export type Order = Omit<Quote, "quoteId" | "cartFingerprint" | "expiresAt"> & {
  orderNumber: string;
  orderStatus: string;
  paymentStatus: string;
  paymentMethod: "COD" | "SIMULATOR";
  reservationExpiresAt: string;
  createdAt: string;
  fulfillmentStatus: string;
  installationStatus: string;
  returnStatus: string;
  refundStatus: string;
  shipping: Shipping;
  guestAccessToken?: string;
  paymentAttempt?: {
    id: string;
    providerReference: string;
    status: string;
    amount: string;
    currency: string;
    expiresAt: string;
    simulationToken?: string;
  };
};

export const money = (amount: string | number, currency = "VND") => `${String(amount).replace(/\B(?=(\d{3})+(?!\d))/g, ".")} ${currency === "VND" ? "₫" : currency}`;
export const quoteCheckout = (shipping: Shipping) => cartRequest<Quote>("/checkout/quote", "POST", shipping);
export const savedAddresses = () => accountRequest<Address[]>("/account/addresses");
export const currentUserProfile = () => accountRequest<User>("/auth/me");
export const createOrder = (quoteId: string, paymentMethod: string, key: string) => cartRequest<Order>("/orders", "POST", { quoteId, paymentMethod, termsAccepted: true }, { "Idempotency-Key": key });
export function saveGuestToken(order: Order) {
  if (order.guestAccessToken && typeof window !== "undefined") {
    sessionStorage.setItem(`mocgia-order-${order.orderNumber}`, order.guestAccessToken);
    sessionStorage.setItem(`mocgia-order-just-created-${order.orderNumber}`, "1");
  }
}
export function setGuestToken(orderNumber: string, token: string) {
  if (typeof window !== "undefined") sessionStorage.setItem(`mocgia-order-${orderNumber}`, token.trim());
}
export function getGuestToken(orderNumber: string): string | null {
  return typeof window === "undefined" ? null : sessionStorage.getItem(`mocgia-order-${orderNumber}`);
}
export function isJustCreatedGuestOrder(orderNumber: string): boolean {
  return typeof window !== "undefined" && sessionStorage.getItem(`mocgia-order-just-created-${orderNumber}`) === "1";
}
export const guestHeaders = (orderNumber: string): Record<string, string> => {
  const token = getGuestToken(orderNumber);
  return token ? { "X-Guest-Order-Token": token } : {};
};
export const getOrder = (orderNumber: string) => cartRequest<Order>(`/orders/${encodeURIComponent(orderNumber)}`, "GET", undefined, guestHeaders(orderNumber));
export const getOrders = (page = 1) => accountRequest<{ items: Order[]; page: number; size: number; total: number }>(`/orders?page=${page}`);
export const retryPayment = (orderNumber: string, key: string) => cartRequest<Order>(`/orders/${encodeURIComponent(orderNumber)}/payments`, "POST", undefined, { ...guestHeaders(orderNumber), "Idempotency-Key": key });
export const simulatePayment = (order: Order, status: string) => cartRequest<Order>(`/demo/payments/${encodeURIComponent(order.paymentAttempt!.id)}/events`, "POST", { status, eventId: crypto.randomUUID(), simulationToken: order.paymentAttempt!.simulationToken }, guestHeaders(order.orderNumber));
