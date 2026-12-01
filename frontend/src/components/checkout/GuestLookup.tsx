"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { getOrder, setGuestToken } from "@/lib/checkout";

export default function GuestLookup() {
  const router = useRouter();
  const [orderNumber, setOrderNumber] = useState("");
  const [token, setToken] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const num = orderNumber.trim();
    const tok = token.trim();
    if (!num || !tok || busy) return;
    setBusy(true);
    setError("");
    setGuestToken(num, tok);
    try {
      await getOrder(num);
      router.push(`/orders/${encodeURIComponent(num)}`);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Không tìm thấy đơn hàng hoặc mã tra cứu chưa chính xác.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main id="main-content" className="checkout-page wrap">
      <nav className="checkout-breadcrumb" aria-label="Đường dẫn">
        <Link href="/">Trang chủ</Link><span aria-hidden="true">/</span>
        <Link href="/orders">Đơn hàng</Link><span aria-hidden="true">/</span>
        <span>Tra cứu khách vãng lai</span>
      </nav>
      <p className="checkout-kicker">MỘC GIA / TRA CỨU ĐƠN HÀNG</p>
      <h1>Tra cứu đơn hàng không cần tài khoản</h1>
      <p className="checkout-intro">Nhập mã đơn hàng và mã tra cứu một lần được cấp sau khi đặt hàng.</p>
      {error && <div className="checkout-alert" role="alert">{error}</div>}
      <section className="checkout-panel">
        <form className="checkout-form" onSubmit={onSubmit}>
          <label>
            Mã đơn hàng *
            <input required placeholder="Ví dụ: MG-..." value={orderNumber} onChange={(event) => setOrderNumber(event.target.value)} />
          </label>
          <label>
            Mã tra cứu đơn hàng *
            <input required placeholder="Nhập mã tra cứu 43 ký tự" value={token} onChange={(event) => setToken(event.target.value)} />
          </label>
          <button className="checkout-button" type="submit" disabled={busy}>
            {busy ? "Đang kiểm tra…" : "Xem chi tiết đơn hàng →"}
          </button>
        </form>
        <div className="checkout-links">
          <Link href="/login">Đăng nhập để xem đơn tài khoản</Link>
          <Link href="/catalog">Tiếp tục khám phá</Link>
        </div>
      </section>
    </main>
  );
}
