import type { Metadata } from "next";
import Header from "@/components/Header";
import CartPage from "@/components/cart/CartPage";
import "./cart.css";

export const metadata: Metadata = { title: "Giỏ hàng | Mộc Gia", robots: { index: false, follow: false } };

export default function Page() {
  return <><a className="skip" href="#main-content">Đến nội dung chính</a><Header /><CartPage /></>;
}
