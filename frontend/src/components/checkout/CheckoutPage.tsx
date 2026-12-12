"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { ApiError, type Address } from "@/lib/account-api";
import { getCart, type Cart } from "@/lib/cart-api";
import { createOrder, currentUserProfile, money, quoteCheckout, savedAddresses, saveGuestToken, type Quote, type Shipping } from "@/lib/checkout";
import ProductThumb from "@/components/catalog/ProductThumb";
import { fallbackProductImageSrc, resolveProductImageSrc } from "@/lib/product-media";

const empty: Shipping = { fullName: "", phone: "", email: "", address: { line1: "", ward: "", province: "" } };
const message = (error: unknown) => error instanceof Error ? error.message : "Không thể hoàn tất yêu cầu. Vui lòng thử lại.";
const simulatorEnabled = process.env.NEXT_PUBLIC_PAYMENT_SIMULATOR_ENABLED !== "false";

export default function CheckoutPage() {
  const router = useRouter();
  const [shipping, setShipping] = useState<Shipping>(empty);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState("");
  const [signedInEmail, setSignedInEmail] = useState("");
  const [deliveryAccess, setDeliveryAccess] = useState("ground");
  const [deliveryNote, setDeliveryNote] = useState("");
  const [cart, setCart] = useState<Cart | null>(null);
  const [quote, setQuote] = useState<Quote | null>(null);
  const [method, setMethod] = useState("COD");
  const [terms, setTerms] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const submitting = useRef(false);
  const alertRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;
    getCart().then(async (result) => {
      if (active) setCart(result);
      try {
        const [profile, list] = await Promise.all([currentUserProfile(), savedAddresses()]);
        if (!active) return;
        setSignedInEmail(profile.email);
        setAddresses(list);
        const def = list.find((item) => item.isDefault) || list[0];
        if (def) {
          setSelectedAddressId(def.id);
          setShipping({
            fullName: def.recipientName || profile.fullName,
            phone: def.phone || profile.phone || "",
            email: profile.email,
            address: {
              line1: [def.line1, def.line2, def.district].filter(Boolean).join(", "),
              ward: def.ward || "",
              province: def.province,
            },
          });
        } else {
          setShipping((current) => ({
            ...current,
            fullName: profile.fullName || current.fullName,
            phone: profile.phone || current.phone,
            email: profile.email || current.email,
          }));
        }
      } catch (cause) {
        if (!(cause instanceof ApiError && cause.status === 401) && active) {
          setError(message(cause));
        }
      }
    }).catch((cause) => {
      if (active) setError(message(cause));
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, []);

  function change(field: keyof Omit<Shipping, "address">, value: string) {
    setShipping((current) => ({ ...current, [field]: value }));
    setQuote(null);
  }

  function changeAddress(field: keyof Shipping["address"], value: string) {
    setShipping((current) => ({ ...current, address: { ...current.address, [field]: value } }));
    setQuote(null);
  }

  function chooseAddress(id: string) {
    setSelectedAddressId(id);
    const address = addresses.find((item) => item.id === id);
    if (address) {
      setShipping((current) => ({
        ...current,
        fullName: address.recipientName,
        phone: address.phone,
        address: {
          line1: [address.line1, address.line2, address.district].filter(Boolean).join(", "),
          ward: address.ward || "",
          province: address.province,
        },
      }));
      setQuote(null);
    }
  }

  async function getQuote(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current) return;
    submitting.current = true;
    setBusy(true);
    setError("");
    try {
      setQuote(await quoteCheckout(shipping));
    } catch (cause) {
      setError(message(cause));
      if (cause instanceof ApiError && cause.status === 409) {
        try { setCart(await getCart()); } catch { /* ignore refresh failure */ }
      }
      setTimeout(() => alertRef.current?.focus(), 0);
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  }

  async function submitOrder() {
    if (!quote || !terms || submitting.current) return;
    if (!simulatorEnabled && method === "SIMULATOR") setMethod("COD");
    submitting.current = true;
    setBusy(true);
    setError("");
    const storageKey = `mocgia-checkout-${quote.quoteId}`;
    let key = sessionStorage.getItem(storageKey);
    if (!key) {
      key = crypto.randomUUID();
      sessionStorage.setItem(storageKey, key);
    }
    try {
      const order = await createOrder(quote.quoteId, method, key);
      saveGuestToken(order);
      sessionStorage.removeItem(storageKey);
      router.push(`/orders/${encodeURIComponent(order.orderNumber)}`);
    } catch (cause) {
      setError(message(cause));
      if (cause instanceof ApiError && cause.status === 409) {
        setQuote(null);
        sessionStorage.removeItem(storageKey);
        try { setCart(await getCart()); } catch { /* ignore */ }
      }
      setTimeout(() => alertRef.current?.focus(), 0);
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  }

  return (
    <main id="main-content" className="checkout-page wrap">
      <nav className="checkout-breadcrumb" aria-label="Đường dẫn">
        <Link href="/">Trang chủ</Link><span aria-hidden="true">/</span>
        <Link href="/cart">Giỏ hàng</Link><span aria-hidden="true">/</span>
        <span>Đặt hàng</span>
      </nav>
      <p className="checkout-kicker">MỘC GIA / ĐẶT HÀNG</p>
      <h1>Thông tin giao hàng &amp; thanh toán</h1>
      <p className="checkout-intro">Hoàn tất thông tin người nhận để nhận báo giá từ máy chủ trước khi xác nhận đơn hàng.</p>
      <ol className="checkout-steps" aria-label="Tiến trình đặt hàng">
        <li aria-current={!quote ? "step" : undefined}>1. Liên hệ &amp; giao hàng</li>
        <li aria-current={quote ? "step" : undefined}>2. Phương thức thanh toán &amp; xác nhận</li>
      </ol>

      {loading && <p role="status">Đang tải giỏ hàng…</p>}
      {error && (
        <div ref={alertRef} tabIndex={-1} className="checkout-alert" role="alert">
          {error}
        </div>
      )}
      {!loading && cart && !cart.items.length && (
        <p>Giỏ hàng đang trống. <Link href="/catalog">Khám phá bộ sưu tập →</Link></p>
      )}
      {!loading && cart && cart.items.length > 0 && (
        <div className="checkout-layout">
          <section className="checkout-panel">
            {signedInEmail ? (
              <p className="checkout-account-bar">Đặt hàng với tài khoản: <strong>{signedInEmail}</strong></p>
            ) : (
              <p className="checkout-account-bar">
                Bạn đang đặt hàng với tư cách khách vãng lai.{" "}
                <Link href="/login">Đăng nhập</Link> để sử dụng sổ địa chỉ và lưu lịch sử đơn hàng.
              </p>
            )}
            <h2>1. Người nhận &amp; địa chỉ giao hàng</h2>
            <form className="checkout-form" onSubmit={getQuote}>
              {addresses.length > 0 && (
                <label>
                  Chọn địa chỉ đã lưu
                  <select value={selectedAddressId} onChange={(event) => chooseAddress(event.target.value)}>
                    <option value="">Nhập địa chỉ khác</option>
                    {addresses.map((address) => (
                      <option key={address.id} value={address.id}>
                        {address.label || address.recipientName} — {address.line1}, {address.province}
                      </option>
                    ))}
                  </select>
                </label>
              )}
              <label>
                Họ và tên người nhận *
                <input required maxLength={120} autoComplete="name" value={shipping.fullName} onChange={(event) => change("fullName", event.target.value)} />
              </label>
              <label>
                Số điện thoại *
                <input required type="tel" inputMode="tel" autoComplete="tel" value={shipping.phone} onChange={(event) => change("phone", event.target.value)} />
              </label>
              <label>
                Email nhận thông báo đơn hàng *
                <input required type="email" autoComplete="email" value={shipping.email} onChange={(event) => change("email", event.target.value)} />
              </label>
              <label>
                Địa chỉ chi tiết (số nhà, tên đường) *
                <input required maxLength={250} autoComplete="address-line1" value={shipping.address.line1} onChange={(event) => changeAddress("line1", event.target.value)} />
              </label>
              <label>
                Phường / xã *
                <input required maxLength={120} value={shipping.address.ward} onChange={(event) => changeAddress("ward", event.target.value)} />
              </label>
              <label>
                Tỉnh / thành phố *
                <input required maxLength={120} autoComplete="address-level1" value={shipping.address.province} onChange={(event) => changeAddress("province", event.target.value)} />
              </label>

              <fieldset className="checkout-bulky">
                <legend>Thông tin hỗ trợ giao hàng nội thất (tùy chọn — bản demo)</legend>
                <label>
                  Điều kiện lối vào / thang máy
                  <select value={deliveryAccess} onChange={(event) => setDeliveryAccess(event.target.value)}>
                    <option value="ground">Nhà mặt đất / Tầng trệt</option>
                    <option value="elevator">Chung cư / Có thang máy</option>
                    <option value="stairs">Tầng lầu đi thang bộ</option>
                  </select>
                </label>
                <label>
                  Ghi chú giao nhận (cửa, hành lang, khung giờ)
                  <input
                    maxLength={200}
                    placeholder="Ví dụ: Hành lang rộng 95cm, gọi trước 30 phút"
                    value={deliveryNote}
                    onChange={(event) => setDeliveryNote(event.target.value)}
                  />
                </label>
                <p className="checkout-muted">Bản demo áp dụng phí vận chuyển cố định 50.000 ₫; ghi chú hỗ trợ không làm thay đổi phí demo.</p>
              </fieldset>

              {!cart.canCheckout && (
                <p className="checkout-alert">
                  Một số sản phẩm chưa thể đặt. Vui lòng kiểm tra lại <Link href="/cart">giỏ hàng</Link>.
                </p>
              )}
              <button className="checkout-button" type="submit" disabled={busy || !cart.canCheckout}>
                {busy ? "Đang tính báo giá…" : quote ? "Cập nhật báo giá →" : "Xem tổng tiền & tiếp tục →"}
              </button>
            </form>
          </section>

          <aside className="checkout-summary" aria-label="Tóm tắt đơn hàng">
            <h2>2. Tóm tắt &amp; thanh toán</h2>
            {quote ? (
              <>
                <ul>
                  {quote.items.map((item) => (
                    <li key={item.skuId} className="checkout-item-row">
                      <div className="checkout-item-photo">
                        <ProductThumb
                          src={resolveProductImageSrc(item.imageUrl, undefined, item.productName)}
                          fallbackSrc={fallbackProductImageSrc(undefined, item.productName)}
                          alt={item.productName}
                          width={800}
                          height={1000}
                          fallbackText="Ảnh"
                        />
                      </div>
                      <div>
                        {item.productName} {item.variant && `— ${item.variant}`} × {item.quantity}
                        <br />
                        <strong>{money(item.subtotal, quote.currency)}</strong>
                      </div>
                    </li>
                  ))}
                </ul>
                {deliveryNote && (
                  <p className="checkout-muted">Ghi chú giao nhận: {deliveryNote}</p>
                )}
                <dl>
                  <div><dt>Tạm tính</dt><dd>{money(quote.subtotal, quote.currency)}</dd></div>
                  <div><dt>{quote.shippingLabel}</dt><dd>{money(quote.shippingFee, quote.currency)}</dd></div>
                  <div className="checkout-total"><dt>Tổng cộng</dt><dd>{money(quote.total, quote.currency)}</dd></div>
                </dl>
                <p className="checkout-muted">
                  Giá và phí do máy chủ tính cho bản demo. Báo giá có hiệu lực đến{" "}
                  {new Date(quote.expiresAt).toLocaleString("vi-VN")}.
                </p>
                <div className="checkout-form">
                  <fieldset>
                    <legend>Phương thức thanh toán</legend>
                    {simulatorEnabled && <label className="checkout-choice">
                      <input type="radio" name="method" checked={method === "COD"} onChange={() => setMethod("COD")} />
                      <span>
                        <strong>Thanh toán khi nhận hàng (COD)</strong>
                        <small className="checkout-choice-hint">Đơn hàng được xác nhận ngay; thanh toán khi nhận hàng.</small>
                      </span>
                    </label>}
                    <label className="checkout-choice">
                      <input type="radio" name="method" checked={method === "SIMULATOR"} onChange={() => setMethod("SIMULATOR")} />
                      <span>
                        <strong>Thanh toán trực tuyến (Cổng mô phỏng Demo)</strong>
                        <small className="checkout-choice-hint">Không thu dữ liệu thẻ thật; mô phỏng trạng thái Thành công / Thất bại / Hủy.</small>
                      </span>
                    </label>
                  </fieldset>
                  <label className="checkout-choice">
                    <input type="checkbox" checked={terms} onChange={(event) => setTerms(event.target.checked)} />
                    <span>Tôi đã kiểm tra thông tin và đồng ý với điều khoản mua hàng &amp; chính sách đổi trả.</span>
                  </label>
                  <button type="button" className="checkout-button" disabled={!terms || busy} onClick={() => void submitOrder()}>
                    {busy ? "Đang tạo đơn…" : method === "COD" ? "Xác nhận đặt hàng (COD) →" : "Đặt hàng & Thanh toán mô phỏng →"}
                  </button>
                </div>
              </>
            ) : (
              <>
                <p>Điền thông tin giao hàng và nhấn &ldquo;Xem tổng tiền &amp; tiếp tục&rdquo; để máy chủ tính phí giao hàng demo và xác thực tồn kho.</p>
                <Link href="/cart" className="checkout-secondary">← Quay lại giỏ hàng</Link>
              </>
            )}
          </aside>
        </div>
      )}
    </main>
  );
}
