import { cartRequest } from "@/lib/account-api";

export type CartItem = {
  id: string; skuId: string; skuCode: string; productName: string; productSlug: string | null;
  imageUrl: string | null; variant: string | null; quantity: number; maxQuantity: number;
  currentUnitPrice: string | null; previousUnitPrice: string | null; subtotal: string | null;
  availability: string; warnings: string[];
};
export type Cart = {
  items: CartItem[]; subtotal: string; discounts: string; estimatedTotal: string;
  currency: string; totalsLabel: string; totalItems: number; canCheckout: boolean; warnings: string[];
};

export function formatCartMoney(amount: string | null, currency = "VND") {
  return amount === null ? "Chưa có giá" : `${amount.replace(/\B(?=(\d{3})+(?!\d))/g, ".")} ${currency === "VND" ? "₫" : currency}`;
}
let currentRead: Promise<Cart> | null = null;
export function getCart() {
  if (!currentRead) currentRead = cartRequest<Cart>("/cart").finally(() => { currentRead = null; });
  return currentRead;
}
export const addCartItem = (skuId: string, quantity = 1) => cartRequest<Cart>("/cart/items", "POST", { skuId, quantity });
export const updateCartItem = (id: string, quantity: number) => cartRequest<Cart>(`/cart/items/${encodeURIComponent(id)}`, "PATCH", { quantity });
export const removeCartItem = (id: string) => cartRequest<Cart>(`/cart/items/${encodeURIComponent(id)}`, "DELETE");
