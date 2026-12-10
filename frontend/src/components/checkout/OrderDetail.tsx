"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { getGuestToken, getOrder, isJustCreatedGuestOrder, money, retryPayment, simulatePayment, type Order } from "@/lib/checkout";
import ProductThumb from "@/components/catalog/ProductThumb";
import { fallbackProductImageSrc, resolveProductImageSrc } from "@/lib/product-media";

const orderLabels: Record<string, string> = {
  PENDING_PAYMENT: "Chờ thanh toán",
  CONFIRMED: "Đã xác nhận",
  EXPIRED: "Đã hết hạn giữ chỗ",
  CANCELLED: "Đã hủy",
};
const paymentLabels: Record<string, string> = {
  UNPAID: "Chưa thanh toán (COD)",
  PENDING: "Đang chờ thanh toán",
  PAID: "Đã thanh toán",
  FAILED: "Thanh toán thất bại",
  CANCELLED: "Đã hủy thanh toán",
  SUCCEEDED: "Thành công",
};
const fulfillmentLabels: Record<string, string> = {
  UNFULFILLED: "Chưa giao hàng",
  PREPARING: "Đang chuẩn bị hàng",
  SHIPPING: "Đang giao hàng",
  DELIVERED: "Giao hàng thành công",
  CANCELLED: "Đã hủy",
};
const installationLabels: Record<string, string> = { NOT_REQUIRED: "Không yêu cầu (demo)" };
const returnLabels: Record<string, string> = { NONE: "Không" };
const refundLabels: Record<string, string> = { NONE: "Không" };

export default function OrderDetail({ orderNumber }: { orderNumber: string }) {
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState("");
  const [guestToken, setGuestTokenState] = useState<string | null>(null);
  const [justCreated, setJustCreated] = useState(false);
  const inFlight = useRef(false);

  async function load() {
    setError("");
    try { setOrder(await getOrder(orderNumber)); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Không thể tải đơn hàng."); }
    finally { setLoading(false); }
  }

  useEffect(() => {
    let active = true;
    getOrder(orderNumber).then((result) => {
      if (active) {
        setOrder(result);
        setGuestTokenState(getGuestToken(orderNumber));
        setJustCreated(isJustCreatedGuestOrder(orderNumber));
      }
    }).catch((cause) => {
      if (active) setError(cause instanceof Error ? cause.message : "Không thể tải đơn hàng.");
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, [orderNumber]);

  async function act(status?: string) {
    if (!order || inFlight.current) return;
    inFlight.current = true;
    setBusy(true);
    setError("");
    try {
      if (status) {
        await simulatePayment(order, status);
      } else {
        const storageKey = `mocgia-payment-${orderNumber}`;
        let key = sessionStorage.getItem(storageKey);
        if (!key) {
          key = crypto.randomUUID();
          sessionStorage.setItem(storageKey, key);
        }
        await retryPayment(orderNumber, key);
        sessionStorage.removeItem(storageKey);
      }
      await load();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Không thể xử lý thanh toán.");
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  }

  async function copyText(value: string, label: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(`Đã sao chép ${label}.`);
    } catch {
      setCopied(`Vui lòng sao chép thủ công ${label}.`);
    }
  }

  const expiryTime = order ? new Date(order.reservationExpiresAt).toLocaleString("vi-VN") : "";

  return (
    <main id="main-content" className="checkout-page wrap">
      <nav className="checkout-breadcrumb" aria-label="Đường dẫn">
        <Link href="/">Trang chủ</Link><span aria-hidden="true">/</span>
        <Link href="/orders">Đơn hàng</Link><span aria-hidden="true">/</span>
        <span>{orderNumber}</span>
      </nav>
      <p className="checkout-kicker">MỘC GIA / ĐƠN HÀNG</p>
      <h1>Chi tiết đơn hàng</h1>
      {copied && <p className="checkout-muted" role="status" aria-live="polite">{copied}</p>}
      {loading && <p role="status">Đang tải đơn hàng…</p>}
      {error && (
        <div className="checkout-alert" role="alert">
          <p>{error}</p>
          <div className="checkout-links">
            <button className="checkout-secondary" type="button" onClick={() => void load()}>Thử lại</button>
            <Link href="/orders/lookup">Tra cứu đơn khách vãng lai</Link>
          </div>
        </div>
      )}
      {order && (
        <>
          {order.paymentStatus === "PAID" && (
            <div className="checkout-success" role="status">
              <strong>Thanh toán thành công.</strong> Hệ thống đã xác nhận thanh toán và giữ tồn cho đơn hàng {order.orderNumber}.
            </div>
          )}
          {order.paymentMethod === "COD" && order.orderStatus === "CONFIRMED" && (
            <div className="checkout-success" role="status">
              <strong>Đặt hàng thành công (Thanh toán khi nhận hàng).</strong> Đơn hàng đã được xác nhận; bạn sẽ thanh toán khi nhận hàng.
            </div>
          )}
          {order.orderStatus === "PENDING_PAYMENT" && order.paymentStatus === "PENDING" && (
            <div className="checkout-notice" role="status">
              <strong>Đang chờ thanh toán.</strong> Sản phẩm đang được giữ tồn kho đến {expiryTime} (15 phút).
            </div>
          )}
          {order.orderStatus === "PENDING_PAYMENT" && order.paymentStatus === "FAILED" && (
            <div className="checkout-alert" role="alert">
              <strong>Thanh toán chưa thành công.</strong> Giao dịch không được xác nhận. Bạn có thể thử thanh toán lại trước {expiryTime} mà không tạo trùng đơn.
            </div>
          )}
          {order.orderStatus === "PENDING_PAYMENT" && order.paymentStatus === "CANCELLED" && (
            <div className="checkout-notice" role="status">
              <strong>Giao dịch đã bị hủy.</strong> Bạn có thể thực hiện lại thanh toán trước {expiryTime}.
            </div>
          )}
          {order.orderStatus === "EXPIRED" && (
            <div className="checkout-alert" role="alert">
              <strong>Đơn hàng đã hết thời gian giữ hàng.</strong> Thời hạn giữ tồn kho đã kết thúc và tồn kho đã được giải phóng.
            </div>
          )}

          {guestToken && justCreated && (
            <section className="checkout-notice" aria-label="Lưu mã tra cứu đơn hàng">
              <strong>Lưu mã tra cứu đơn hàng (chỉ cấp một lần cho khách vãng lai)</strong>
              <p className="checkout-muted">
                Hãy sao chép mã đơn hàng và mã tra cứu dưới đây để theo dõi hoặc thử lại thanh toán sau khi rời trang.
              </p>
              <div className="checkout-token-box">{guestToken}</div>
              <div className="checkout-links">
                <button type="button" className="checkout-secondary" onClick={() => void copyText(guestToken, "mã tra cứu")}>
                  Sao chép mã tra cứu
                </button>
                <button type="button" className="checkout-secondary" onClick={() => void copyText(order.orderNumber, "mã đơn hàng")}>
                  Sao chép mã đơn hàng
                </button>
              </div>
            </section>
          )}

          <div className="checkout-layout">
            <section className="checkout-panel">
              <h2>Mã đơn {order.orderNumber}</h2>
              <p className="checkout-muted">Đặt lúc: {new Date(order.createdAt).toLocaleString("vi-VN")}</p>

              <dl className="checkout-statuses" aria-label="Trạng thái độc lập của đơn hàng">
                <div><dt>Đơn hàng</dt><dd>{orderLabels[order.orderStatus] || order.orderStatus}</dd></div>
                <div><dt>Thanh toán</dt><dd>{paymentLabels[order.paymentStatus] || order.paymentStatus}</dd></div>
                <div><dt>Giao hàng</dt><dd>{fulfillmentLabels[order.fulfillmentStatus] || order.fulfillmentStatus}</dd></div>
                <div><dt>Lắp đặt</dt><dd>{installationLabels[order.installationStatus] || order.installationStatus}</dd></div>
                <div><dt>Đổi trả</dt><dd>{returnLabels[order.returnStatus] || order.returnStatus}</dd></div>
                <div><dt>Hoàn tiền</dt><dd>{refundLabels[order.refundStatus] || order.refundStatus}</dd></div>
              </dl>

              <p className="checkout-muted">
                <strong>Người nhận:</strong> {order.shipping.fullName}
                <br />{order.shipping.phone} · {order.shipping.email}
                <br />{[order.shipping.address.line1, order.shipping.address.ward, order.shipping.address.province].filter(Boolean).join(", ")}
              </p>

              {order.paymentMethod === "SIMULATOR" && order.paymentAttempt?.status === "PENDING" && order.paymentAttempt.simulationToken && order.orderStatus === "PENDING_PAYMENT" && (
                <div className="checkout-sim">
                  <span className="checkout-sim-badge">CỔNG THANH TOÁN MÔ PHỎNG — DEMO ONLY</span>
                  <h2>Xác nhận kết quả thanh toán mô phỏng</h2>
                  <p className="checkout-muted">
                    Mã lượt thanh toán: <strong>{order.paymentAttempt.providerReference}</strong> · Giữ tồn đến {expiryTime}.
                    Không thu thập dữ liệu thẻ hay giao dịch tài chính thật.
                  </p>
                  <div className="checkout-links">
                    <button className="checkout-button" type="button" disabled={busy} onClick={() => void act("SUCCEEDED")}>
                      Mô phỏng: Thanh toán thành công
                    </button>
                    <button className="checkout-secondary" type="button" disabled={busy} onClick={() => void act("FAILED")}>
                      Mô phỏng: Thất bại
                    </button>
                    <button className="checkout-secondary" type="button" disabled={busy} onClick={() => void act("CANCELLED")}>
                      Hủy thanh toán
                    </button>
                  </div>
                </div>
              )}

              {order.paymentMethod === "SIMULATOR" && ["FAILED", "CANCELLED"].includes(order.paymentStatus) && order.orderStatus === "PENDING_PAYMENT" && (
                <div className="checkout-links">
                  <button className="checkout-button" type="button" disabled={busy} onClick={() => void act()}>
                    {busy ? "Đang tạo lượt thanh toán mới…" : "Thử thanh toán lại →"}
                  </button>
                </div>
              )}

              {busy && <p role="status">Đang xác nhận với hệ thống…</p>}
              <div className="checkout-links">
                <Link href="/orders">Đơn hàng của tôi</Link>
                <Link href="/orders/lookup">Tra cứu đơn khác</Link>
                <Link href="/catalog">Tiếp tục khám phá</Link>
              </div>
            </section>

            <aside className="checkout-summary" aria-label="Chi tiết sản phẩm và thanh toán">
              <h2>Sản phẩm đã đặt (Snapshot)</h2>
              <ul>
                {order.items.map((item) => (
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
                      <span className="checkout-muted">SKU {item.skuCode} · {money(item.unitPrice, order.currency)}/sp</span>
                      <br />
                      <strong>{money(item.subtotal, order.currency)}</strong>
                    </div>
                  </li>
                ))}
              </ul>
              <dl>
                <div><dt>Tạm tính</dt><dd>{money(order.subtotal, order.currency)}</dd></div>
                <div><dt>{order.shippingLabel || "Phí giao hàng demo"}</dt><dd>{money(order.shippingFee, order.currency)}</dd></div>
                <div className="checkout-total"><dt>Tổng cộng</dt><dd>{money(order.total, order.currency)}</dd></div>
              </dl>
            </aside>
          </div>
        </>
      )}
    </main>
  );
}
