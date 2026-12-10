"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ApiError } from "@/lib/account-api";
import { getOrders, money, type Order } from "@/lib/checkout";

const orderLabels: Record<string, string> = {
  PENDING_PAYMENT: "Chờ thanh toán",
  CONFIRMED: "Đã xác nhận",
  EXPIRED: "Đã hết hạn",
  CANCELLED: "Đã hủy",
};
const fulfillmentLabels: Record<string, string> = {
  UNFULFILLED: "Chưa giao hàng",
  PREPARING: "Đang chuẩn bị hàng",
  SHIPPING: "Đang giao hàng",
  DELIVERED: "Giao hàng thành công",
  CANCELLED: "Đã hủy",
};
const paymentLabels: Record<string, string> = { UNPAID: "COD (Chưa thu)", PENDING: "Chờ thanh toán", PAID: "Đã thanh toán", FAILED: "Thất bại", CANCELLED: "Đã hủy" };

export default function OrderHistory() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [size, setSize] = useState(20);

  useEffect(() => {
    let active = true;
    getOrders(page)
      .then((result) => {
        if (active) {
          setOrders(result.items);
          setTotal(result.total);
          setSize(result.size);
          setError("");
        }
      })
      .catch((cause) => {
        if (active) {
          setError(cause instanceof ApiError && cause.status === 401
            ? "Vui lòng đăng nhập để xem lịch sử đơn hàng, hoặc dùng trang tra cứu dành cho khách vãng lai."
            : cause instanceof Error ? cause.message : "Không thể tải đơn hàng.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [page]);

  return (
    <main id="main-content" className="checkout-page wrap">
      <nav className="checkout-breadcrumb" aria-label="Đường dẫn">
        <Link href="/">Trang chủ</Link><span aria-hidden="true">/</span>
        <Link href="/account">Tài khoản</Link><span aria-hidden="true">/</span>
        <span>Đơn hàng của tôi</span>
      </nav>
      <p className="checkout-kicker">MỘC GIA / TÀI KHOẢN</p>
      <h1>Đơn hàng của tôi</h1>
      {loading && <p role="status">Đang tải đơn hàng…</p>}
      {error && (
        <div className="checkout-alert" role="alert">
          <p>{error}</p>
          <div className="checkout-links">
            <Link href="/login">Đăng nhập</Link>
            <Link href="/orders/lookup">Tra cứu đơn khách vãng lai</Link>
          </div>
        </div>
      )}
      {!loading && !error && (!orders.length ? (
        <p>Bạn chưa có đơn hàng nào. <Link href="/catalog">Khám phá bộ sưu tập →</Link></p>
      ) : (
        <>
          <ul className="order-list">
            {orders.map((order) => (
              <li key={order.orderNumber}>
                <div>
                  <Link href={`/orders/${encodeURIComponent(order.orderNumber)}`}>Đơn {order.orderNumber}</Link>
                  <br />
                  <span className="checkout-muted">
                    {new Date(order.createdAt).toLocaleString("vi-VN")} · {orderLabels[order.orderStatus] || order.orderStatus} · {fulfillmentLabels[order.fulfillmentStatus] || order.fulfillmentStatus} · {paymentLabels[order.paymentStatus] || order.paymentStatus}
                  </span>
                </div>
                <strong>{money(order.total, order.currency)}</strong>
              </li>
            ))}
          </ul>
          <nav className="checkout-links" aria-label="Trang đơn hàng">
            <button className="checkout-secondary" type="button" disabled={page <= 1} onClick={() => setPage(page - 1)}>← Trang trước</button>
            <span>Trang {page}</span>
            <button className="checkout-secondary" type="button" disabled={page * size >= total} onClick={() => setPage(page + 1)}>Trang sau →</button>
          </nav>
        </>
      ))}
    </main>
  );
}
