"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { getOrder, money, retryPayment, simulatePayment, type Order } from "@/lib/checkout";

const labels: Record<string, string> = { PENDING_PAYMENT: "Chờ thanh toán", CONFIRMED: "Đã xác nhận", EXPIRED: "Đã hết hạn", UNPAID: "Chưa thanh toán", PENDING: "Đang chờ thanh toán", PAID: "Đã thanh toán", FAILED: "Thanh toán không thành công", CANCELLED: "Đã hủy thanh toán", SUCCEEDED: "Thành công" };

export default function OrderDetail({ orderNumber }: { orderNumber: string }) {
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const inFlight = useRef(false);
  async function load() {
    setError("");
    try { setOrder(await getOrder(orderNumber)); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Không thể tải đơn hàng."); }
    finally { setLoading(false); }
  }
  useEffect(() => {
    let active = true;
    getOrder(orderNumber).then((result) => { if (active) setOrder(result); }).catch((cause) => { if (active) setError(cause instanceof Error ? cause.message : "Không thể tải đơn hàng."); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [orderNumber]);
  async function act(status?: string) {
    if (!order || inFlight.current) return;
    inFlight.current = true; setBusy(true); setError("");
    try {
      if (status) await simulatePayment(order, status);
      else {
        const storageKey = `mocgia-payment-${orderNumber}`;
        let key = sessionStorage.getItem(storageKey);
        if (!key) { key = crypto.randomUUID(); sessionStorage.setItem(storageKey, key); }
        await retryPayment(orderNumber, key); sessionStorage.removeItem(storageKey);
      }
      await load();
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Không thể xử lý thanh toán."); }
    finally { inFlight.current = false; setBusy(false); }
  }
  return <main id="main-content" className="checkout-page wrap"><p className="checkout-kicker">MỘC GIA / ĐƠN HÀNG</p><h1>Đơn hàng của bạn</h1>
    {loading && <p role="status">Đang tải đơn hàng…</p>}{error && <div className="checkout-alert" role="alert">{error} <button className="checkout-secondary" type="button" onClick={() => void load()}>Thử lại</button></div>}
    {order && <div className="checkout-layout"><section className="checkout-panel"><h2>Mã đơn {order.orderNumber}</h2><p>Trạng thái đơn: <strong>{labels[order.orderStatus] || order.orderStatus}</strong><br />Thanh toán: <strong>{labels[order.paymentStatus] || order.paymentStatus}</strong></p>
      <p className="checkout-muted">Người nhận: {order.shipping.fullName}<br />{order.shipping.phone}<br />{[order.shipping.address.line1, order.shipping.address.ward, order.shipping.address.province].filter(Boolean).join(", ")}</p>
      {order.paymentMethod === "COD" && <p className="checkout-success">Bạn đã chọn thanh toán khi nhận hàng.</p>}
      {order.paymentMethod === "SIMULATOR" && order.paymentAttempt?.status === "PENDING" && order.paymentAttempt.simulationToken && <div className="checkout-panel"><h2>Thanh toán mô phỏng</h2><p>Chỉ dành cho bản demo, không có giao dịch hay dữ liệu thẻ thật.</p><div className="checkout-links"><button className="checkout-button" type="button" disabled={busy} onClick={() => void act("SUCCEEDED")}>Mô phỏng thành công</button><button className="checkout-secondary" type="button" disabled={busy} onClick={() => void act("FAILED")}>Mô phỏng thất bại</button><button className="checkout-secondary" type="button" disabled={busy} onClick={() => void act("CANCELLED")}>Hủy thanh toán</button></div></div>}
      {order.paymentMethod === "SIMULATOR" && ["FAILED", "CANCELLED"].includes(order.paymentStatus) && order.orderStatus === "PENDING_PAYMENT" && <button className="checkout-button" type="button" disabled={busy} onClick={() => void act()}>Thử thanh toán lại</button>}
      {busy && <p role="status">Đang xác nhận với hệ thống…</p>}<div className="checkout-links"><Link href="/orders">Đơn hàng của tôi</Link><Link href="/catalog">Tiếp tục khám phá</Link></div>
    </section><aside className="checkout-summary"><h2>Chi tiết đơn hàng</h2><ul>{order.items.map((item) => <li key={item.skuId}>{item.productName} {item.variant && `— ${item.variant}`} × {item.quantity}<br /><strong>{money(item.subtotal, order.currency)}</strong></li>)}</ul><dl><div><dt>Tạm tính</dt><dd>{money(order.subtotal, order.currency)}</dd></div><div><dt>Phí giao hàng demo</dt><dd>{money(order.shippingFee, order.currency)}</dd></div><div className="checkout-total"><dt>Tổng cộng</dt><dd>{money(order.total, order.currency)}</dd></div></dl></aside></div>}
  </main>;
}
