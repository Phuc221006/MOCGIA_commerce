import type { Metadata } from "next";
import GuestLookup from "@/components/checkout/GuestLookup";
import "@/components/checkout/checkout.css";

export const metadata: Metadata = { title: "Tra cứu đơn hàng — Mộc Gia", robots: { index: false } };

export default function Page() { return <GuestLookup />; }
