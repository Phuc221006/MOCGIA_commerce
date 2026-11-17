import type { Metadata } from "next";
import AccountPage from "@/components/account/AccountPage";

export const metadata: Metadata = {
  title: "Đơn hàng của tôi — Mộc Gia",
  description: "Theo dõi đơn hàng của bạn tại Mộc Gia.",
};

export default function Page() { return <AccountPage section="orders" />; }
