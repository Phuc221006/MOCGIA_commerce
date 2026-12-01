"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import ProductThumb from "@/components/catalog/ProductThumb";
import { getCart, removeCartItem, updateCartItem, formatCartMoney, type Cart } from "@/lib/cart-api";
import { ApiError } from "@/lib/account-api";
import { fallbackProductImageSrc, resolveProductImageSrc } from "@/lib/product-media";

const availabilityLabels: Record<string, string> = {
  AVAILABLE: "Có sẵn",
  LOW_STOCK: "Số lượng có sẵn hạn chế",
  OUT_OF_STOCK: "Tạm hết hàng",
  UNAVAILABLE: "Sản phẩm chưa khả dụng",
  DISCONTINUED: "Sản phẩm đã ngừng kinh doanh",
  PRICE_UNAVAILABLE: "Giá sản phẩm chưa có",
  MADE_TO_ORDER: "Sản phẩm đặt làm",
  QUANTITY_EXCEEDS_AVAILABILITY: "Số lượng vượt quá hàng hiện có",
};
const warningLabels: Record<string, string> = {
  PRICE_UPDATED: "Giá sản phẩm trong giỏ đã thay đổi. Vui lòng kiểm tra trước khi đặt hàng.",
  PRICE_CHANGED: "Giá sản phẩm trong giỏ đã thay đổi. Vui lòng kiểm tra trước khi đặt hàng.",
  QUANTITY_CLAMPED_TO_LIMIT: "Số lượng đã được điều chỉnh theo giới hạn tối đa.",
  QUANTITY_EXCEEDS_LIMIT: "Số lượng vượt quá giới hạn của sản phẩm.",
  SUBTOTAL_INCOMPLETE: "Tạm tính chưa bao gồm sản phẩm chưa có giá.",
};
const unpurchasableStates = new Set(["OUT_OF_STOCK", "DISCONTINUED", "UNAVAILABLE", "PRICE_UNAVAILABLE", "MADE_TO_ORDER"]);
const errorMessage = (cause: unknown) => cause instanceof ApiError ? cause.message : "Không thể kết nối. Vui lòng thử lại.";

export default function CartPage() {
  const [cart, setCart] = useState<Cart | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [announcement, setAnnouncement] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);

  async function load() {
    setLoading(true);
    setError("");
    try { setCart(await getCart()); }
    catch (cause) { setError(errorMessage(cause)); }
    finally { setLoading(false); }
  }

  useEffect(() => {
    let active = true;
    getCart().then((result) => { if (active) setCart(result); })
      .catch((cause) => { if (active) setError(errorMessage(cause)); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  async function change(id: string, quantity: number) {
    setBusy(id);
    setError("");
    try {
      setCart(await updateCartItem(id, quantity));
      setAnnouncement("Đã cập nhật số lượng và giá giỏ hàng.");
    } catch (cause) { setError(errorMessage(cause)); }
    finally { setBusy(""); }
  }

  async function remove(id: string) {
    setBusy(id);
    setError("");
    try {
      const next = await removeCartItem(id);
      setCart(next);
      setAnnouncement("Đã xóa sản phẩm khỏi giỏ hàng.");
      heading.current?.focus();
    } catch (cause) { setError(errorMessage(cause)); }
    finally { setBusy(""); }
  }

  const hasMto = Boolean(cart?.items.some((item) => item.availability === "MADE_TO_ORDER"));
  const canProceedCheckout = Boolean(cart && cart.canCheckout && !hasMto && !busy);

  return (
    <main id="main-content" className="cart-page wrap">
      <nav className="cart-breadcrumb" aria-label="Đường dẫn">
        <Link href="/">Trang chủ</Link><span aria-hidden="true">/</span><span>Giỏ hàng</span>
      </nav>
      <p className="cart-kicker">MỘC GIA / GIỎ HÀNG</p>
      <h1 tabIndex={-1} ref={heading}>Giỏ hàng {cart && <span>({cart.totalItems})</span>}</h1>
      <p className="cart-intro">Những lựa chọn dành cho không gian của bạn.</p>
      <p className="cart-sr-only" role="status" aria-live="polite">{announcement}</p>
      {loading && !cart && <p role="status" className="cart-status">Đang tải giỏ hàng…</p>}
      {error && (
        <div className="cart-alert" role="alert">
          <p>{error}</p>
          <button type="button" onClick={() => void load()} disabled={loading}>Thử lại</button>
        </div>
      )}
      {cart && !cart.items.length && (
        <section className="cart-empty">
          <p className="cart-kicker">MỘT KHỞI ĐẦU NHẸ NHÀNG</p>
          <h2>Giỏ hàng của bạn đang trống.</h2>
          <p>Hãy tìm một món đồ phù hợp với nhịp sống của bạn.</p>
          <Link href="/catalog">Khám phá bộ sưu tập <span aria-hidden="true">↗</span></Link>
        </section>
      )}
      {cart && cart.items.length > 0 && (
        <div className="cart-layout">
          <section aria-labelledby="cart-items-heading">
            <h2 id="cart-items-heading" className="cart-section-heading">Sản phẩm đã chọn</h2>
            {cart.warnings?.map((warning, index) => (
              <p className="cart-notice" role="status" key={`${warning}-${index}`}>
                {warningLabels[warning] || "Thông tin giỏ hàng đã thay đổi. Vui lòng kiểm tra lại."}
              </p>
            ))}
            <ul className="cart-items">
              {cart.items.map((item) => {
                const blockedItem = unpurchasableStates.has(item.availability);
                const itemBusy = busy === item.id;
                const priceChanged = item.previousUnitPrice !== null && item.currentUnitPrice !== item.previousUnitPrice;
                return (
                  <li key={item.id} className={`cart-item${blockedItem ? " cart-item-muted" : ""}`}>
                    <div className="cart-photo">
                      <ProductThumb
                        src={resolveProductImageSrc(item.imageUrl, item.productSlug, item.productName)}
                        fallbackSrc={fallbackProductImageSrc(item.productSlug, item.productName)}
                        alt={`Hình ảnh ${item.productName}`}
                        width={800}
                        height={1000}
                        loading="lazy"
                        fallbackText="Ảnh đang được cập nhật"
                      />
                    </div>
                    <div className="cart-item-content">
                      <div className="cart-item-top">
                        <div>
                          <h3>
                            {item.productSlug ? (
                              <Link href={`/products/${encodeURIComponent(item.productSlug)}?sku=${encodeURIComponent(item.skuId)}`}>
                                {item.productName}
                              </Link>
                            ) : (
                              item.productName
                            )}
                          </h3>
                          {item.variant && <p className="cart-variant">{item.variant}</p>}
                          <p className="cart-sku">SKU {item.skuCode}</p>
                        </div>
                        <div className="cart-prices">
                          {priceChanged && <del>{formatCartMoney(item.previousUnitPrice, cart.currency)}</del>}
                          <strong>{formatCartMoney(item.currentUnitPrice, cart.currency)}</strong>
                          <small>mỗi sản phẩm</small>
                        </div>
                      </div>
                      <p className={`cart-availability ${item.availability === "AVAILABLE" ? "" : "cart-warning"}`}>
                        {availabilityLabels[item.availability] || "Tình trạng đang được cập nhật"}
                      </p>
                      {priceChanged && (
                        <p className="cart-notice" role="status">
                          Giá của {item.productName} đã đổi từ {formatCartMoney(item.previousUnitPrice, cart.currency)} thành {formatCartMoney(item.currentUnitPrice, cart.currency)}.
                        </p>
                      )}
                      {item.warnings?.filter((warning) => warning !== "PRICE_UPDATED" && warning !== "PRICE_CHANGED").map((warning, index) => (
                        <p className="cart-warning" key={`${warning}-${index}`}>
                          {warningLabels[warning] || "Thông tin sản phẩm đã thay đổi. Vui lòng kiểm tra lại."}
                        </p>
                      ))}
                      <div className="cart-item-bottom">
                        <div className="cart-stepper" role="group" aria-label={`Số lượng ${item.productName}`}>
                          <button
                            type="button"
                            aria-label={`Giảm số lượng ${item.productName}`}
                            disabled={Boolean(busy) || blockedItem || item.quantity <= 1}
                            onClick={() => void change(item.id, item.quantity - 1)}
                          >
                            −
                          </button>
                          <span aria-live="polite">{item.quantity}</span>
                          <button
                            type="button"
                            aria-label={`Tăng số lượng ${item.productName}`}
                            disabled={Boolean(busy) || blockedItem || item.quantity >= item.maxQuantity}
                            onClick={() => void change(item.id, item.quantity + 1)}
                          >
                            +
                          </button>
                        </div>
                        <button type="button" className="cart-remove" disabled={Boolean(busy)} onClick={() => void remove(item.id)}>
                          Xóa <span className="cart-sr-only">{item.productName}</span>
                        </button>
                        {itemBusy && <span role="status" className="cart-pending">Đang cập nhật…</span>}
                      </div>
                      <p className="cart-line-total">Thành tiền: {formatCartMoney(item.subtotal, cart.currency)}</p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
          <aside className="cart-summary" aria-labelledby="cart-summary-heading">
            <h2 id="cart-summary-heading">Tóm tắt giỏ hàng</h2>
            <dl>
              <div><dt>Tạm tính</dt><dd>{formatCartMoney(cart.subtotal, cart.currency)}</dd></div>
              <div><dt>Giảm giá</dt><dd>{formatCartMoney(cart.discounts, cart.currency)}</dd></div>
              <div><dt>Vận chuyển và lắp đặt</dt><dd>Tính ở bước tiếp theo</dd></div>
              <div className="cart-total"><dt>Tổng tạm tính</dt><dd>{formatCartMoney(cart.estimatedTotal, cart.currency)}</dd></div>
            </dl>
            <p className="cart-disclaimer">Giá và tình trạng hàng được xác thực lại bởi máy chủ trước khi đặt hàng.</p>
            {canProceedCheckout ? (
              <Link href="/checkout" className="cart-checkout">Tiếp tục đặt hàng →</Link>
            ) : (
              <>
                <button type="button" className="cart-checkout" disabled>Tiếp tục đặt hàng</button>
                <p className="cart-warning" role="status">
                  {hasMto
                    ? "Phiên bản demo hiện chỉ hỗ trợ đặt trực tuyến sản phẩm có sẵn trong kho. Vui lòng xóa sản phẩm đặt làm để tiếp tục."
                    : "Có sản phẩm chưa khả dụng hoặc vượt số lượng cho phép. Vui lòng kiểm tra lại trước khi đặt hàng."}
                </p>
              </>
            )}
            <Link href="/catalog" className="cart-continue">Tiếp tục khám phá <span aria-hidden="true">↗</span></Link>
          </aside>
        </div>
      )}
    </main>
  );
}
