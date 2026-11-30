"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { ApiError, type Address } from "@/lib/account-api";
import { getCart, type Cart } from "@/lib/cart-api";
import { createOrder, money, quoteCheckout, savedAddresses, saveGuestToken, type Quote, type Shipping } from "@/lib/checkout";

const empty: Shipping = { fullName: "", phone: "", email: "", address: { line1: "", ward: "", province: "" } };
const message = (error: unknown) => error instanceof Error ? error.message : "Không thể hoàn tất yêu cầu. Vui lòng thử lại.";

export default function CheckoutPage() {
  const router = useRouter();
  const [shipping, setShipping] = useState<Shipping>(empty);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [cart, setCart] = useState<Cart | null>(null);
  const [quote, setQuote] = useState<Quote | null>(null);
  const [method, setMethod] = useState("COD");
  const [terms, setTerms] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const submitting = useRef(false);

  useEffect(() => {
    let active = true;
    getCart().then(async (result) => {
      if (active) setCart(result);
      try { const list = await savedAddresses(); if (active) setAddresses(list); }
      catch (cause) { if (!(cause instanceof ApiError && cause.status === 401) && active) setError(message(cause)); }
    }).catch((cause) => { if (active) setError(message(cause)); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);
  function change(field: keyof Omit<Shipping, "address">, value: string) { setShipping((current) => ({ ...current, [field]: value })); setQuote(null); }
  function changeAddress(field: keyof Shipping["address"], value: string) { setShipping((current) => ({ ...current, address: { ...current.address, [field]: value } })); setQuote(null); }
  function chooseAddress(id: string) {
    const address = addresses.find((item) => item.id === id);
    if (address) { setShipping((current) => ({ ...current, fullName: address.recipientName, phone: address.phone, address: { line1: [address.line1, address.line2, address.district].filter(Boolean).join(", "), ward: address.ward || "", province: address.province } })); setQuote(null); }
  }
  async function getQuote(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (submitting.current) return;
    submitting.current = true; setBusy(true); setError("");
    try { setQuote(await quoteCheckout(shipping)); }
    catch (cause) { setError(message(cause)); }
    finally { submitting.current = false; setBusy(false); }
  }
  async function submitOrder() {
    if (!quote || !terms || submitting.current) return;
    submitting.current = true; setBusy(true); setError("");
    const storageKey = `mocgia-checkout-${quote.quoteId}`;
    let key = sessionStorage.getItem(storageKey);
    if (!key) { key = crypto.randomUUID(); sessionStorage.setItem(storageKey, key); }
    try {
      const order = await createOrder(quote.quoteId, method, key);
      saveGuestToken(order); sessionStorage.removeItem(storageKey);
      router.push(`/orders/${encodeURIComponent(order.orderNumber)}`);
    } catch (cause) { setError(message(cause)); }
    finally { submitting.current = false; setBusy(false); }
  }
  return <main id="main-content" className="checkout-page wrap">
    <p className="checkout-kicker">MỘC GIA / ĐẶT HÀNG</p><h1>Thông tin giao hàng</h1><p className="checkout-intro">Hoàn tất thông tin để xem tổng tiền trước khi xác nhận.</p>
    {loading && <p role="status">Đang tải giỏ hàng…</p>}{error && <p className="checkout-alert" role="alert">{error}</p>}
    {!loading && cart && !cart.items.length && <p>Giỏ hàng đang trống. <Link href="/catalog">Khám phá bộ sưu tập →</Link></p>}
    {!loading && cart && cart.items.length > 0 && <div className="checkout-layout"><section className="checkout-panel"><h2>Người nhận</h2>
      <form className="checkout-form" onSubmit={getQuote}>
        {addresses.length > 0 && <label>Chọn địa chỉ đã lưu<select defaultValue="" onChange={(event) => chooseAddress(event.target.value)}><option value="">Nhập địa chỉ khác</option>{addresses.map((address) => <option key={address.id} value={address.id}>{address.label || address.recipientName} — {address.line1}, {address.province}</option>)}</select></label>}
        <label>Họ và tên<input required maxLength={120} autoComplete="name" value={shipping.fullName} onChange={(event) => change("fullName", event.target.value)} /></label>
        <label>Số điện thoại<input required type="tel" autoComplete="tel" value={shipping.phone} onChange={(event) => change("phone", event.target.value)} /></label>
        <label>Email<input required type="email" autoComplete="email" value={shipping.email} onChange={(event) => change("email", event.target.value)} /></label>
        <label>Địa chỉ chi tiết<input required autoComplete="address-line1" value={shipping.address.line1} onChange={(event) => changeAddress("line1", event.target.value)} /></label>
        <label>Phường / xã<input required value={shipping.address.ward} onChange={(event) => changeAddress("ward", event.target.value)} /></label>
        <label>Tỉnh / thành phố<input required autoComplete="address-level1" value={shipping.address.province} onChange={(event) => changeAddress("province", event.target.value)} /></label>
        {!cart.canCheckout && <p className="checkout-alert">Một số sản phẩm chưa thể đặt. Vui lòng kiểm tra lại <Link href="/cart">giỏ hàng</Link>.</p>}
        <button className="checkout-button" disabled={busy || !cart.canCheckout}>{busy ? "Đang xử lý…" : "Xem tổng tiền →"}</button>
      </form></section><aside className="checkout-summary" aria-label="Tóm tắt đơn hàng"><h2>Tóm tắt đơn hàng</h2>
        {quote ? <><ul>{quote.items.map((item) => <li key={item.skuId}>{item.productName} {item.variant && `— ${item.variant}`} × {item.quantity}<br /><strong>{money(item.subtotal, quote.currency)}</strong></li>)}</ul><dl><div><dt>Tạm tính</dt><dd>{money(quote.subtotal, quote.currency)}</dd></div><div><dt>{quote.shippingLabel}</dt><dd>{money(quote.shippingFee, quote.currency)}</dd></div><div className="checkout-total"><dt>Tổng cộng</dt><dd>{money(quote.total, quote.currency)}</dd></div></dl><p className="checkout-muted">Giá và phí do máy chủ tính cho bản demo. Báo giá có hiệu lực đến {new Date(quote.expiresAt).toLocaleString("vi-VN")}.</p>
          <div className="checkout-form"><fieldset><legend>Phương thức thanh toán</legend><label className="checkout-choice"><input type="radio" name="method" checked={method === "COD"} onChange={() => setMethod("COD")} /> Thanh toán khi nhận hàng (COD)</label><label className="checkout-choice"><input type="radio" name="method" checked={method === "SIMULATOR"} onChange={() => setMethod("SIMULATOR")} /> Thanh toán mô phỏng (không giao dịch thật)</label></fieldset><label className="checkout-choice"><input type="checkbox" checked={terms} onChange={(event) => setTerms(event.target.checked)} /> Tôi đồng ý với điều khoản mua hàng và chính sách đổi trả.</label><button type="button" className="checkout-button" disabled={!terms || busy} onClick={() => void submitOrder()}>{busy ? "Đang tạo đơn…" : "Xác nhận đặt hàng →"}</button></div></> : <><p>Kiểm tra thông tin giao hàng để nhận báo giá từ hệ thống.</p><Link href="/cart">← Quay lại giỏ hàng</Link></>}
      </aside></div>}
  </main>;
}
