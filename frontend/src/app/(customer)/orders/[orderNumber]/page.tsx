import type { Metadata } from "next";
import { Suspense } from "react";
import OrderDetail from "@/components/checkout/OrderDetail";
import "@/components/checkout/checkout.css";

export const metadata: Metadata = { title: "Chi tiết đơn hàng — Mộc Gia", robots: { index: false } };

async function Detail({ params }: { params: Promise<{ orderNumber: string }> }) {
  const { orderNumber } = await params;
  return <OrderDetail orderNumber={orderNumber} />;
}

export default function Page({ params }: { params: Promise<{ orderNumber: string }> }) {
  return <Suspense fallback={<main id="main-content" className="checkout-page wrap"><p role="status">Đang tải đơn hàng…</p></main>}><Detail params={params} /></Suspense>;
}
