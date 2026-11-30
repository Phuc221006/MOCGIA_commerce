import type { Metadata } from "next";
import CheckoutPage from "@/components/checkout/CheckoutPage";
import "@/components/checkout/checkout.css";

export const metadata: Metadata = { title: "Đặt hàng — Mộc Gia", robots: { index: false } };

export default function Page() { return <CheckoutPage />; }
