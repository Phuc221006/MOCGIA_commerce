"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ApiError } from "@/lib/account-api";
import { getOrders, money, type Order } from "@/lib/checkout";

export default function OrderHistory() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [size, setSize] = useState(20);
  useEffect(() => {
    let active = true;
    getOrders(page).then((result) => { if (active) { setOrders(result.items); setTotal(result.total); setSize(result.size); setError(""); } }).catch((cause) => { if (active) setError(cause instanceof ApiError && cause.status === 401 ? "Vui lòng đăng nhập để xem đơn hàng." : cause instanceof Error ? cause.message : "Không thể tải đơn hàng."); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [page]);
  return <main id="main-content" className="checkout-page wrap"><p className="checkout-kicker">MỘC GIA / TÀI KHOẢN</p><h1>Đơn hàng của tôi</h1>{loading && <p role="status">Đang tải đơn hàng…</p>}{error && <p className="checkout-alert" role="alert">{error} <Link href="/login">Đăng nhập</Link></p>}{!loading && !error && (!orders.length ? <p>Bạn chưa có đơn hàng nào. <Link href="/catalog">Khám phá bộ sưu tập →</Link></p> : <><ul className="order-list">{orders.map((order) => <li key={order.orderNumber}><div><Link href={`/orders/${encodeURIComponent(order.orderNumber)}`}>Đơn {order.orderNumber}</Link><br /><span className="checkout-muted">{new Date(order.createdAt).toLocaleDateString("vi-VN")}</span></div><strong>{money(order.total, order.currency)}</strong></li>)}</ul><nav className="checkout-links" aria-label="Trang đơn hàng"><button className="checkout-secondary" disabled={page <= 1} onClick={() => setPage(page - 1)}>← Trang trước</button><span>Trang {page}</span><button className="checkout-secondary" disabled={page * size >= total} onClick={() => setPage(page + 1)}>Trang sau →</button></nav></>)}</main>;
}
