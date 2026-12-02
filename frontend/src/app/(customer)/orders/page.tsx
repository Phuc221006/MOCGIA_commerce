import type { Metadata } from "next";
import OrderHistory from "@/components/checkout/OrderHistory";
import "@/components/checkout/checkout.css";

export const metadata: Metadata = { title: "Đơn hàng — Mộc Gia", robots: { index: false } };

export default function Page() { return <OrderHistory />; }
