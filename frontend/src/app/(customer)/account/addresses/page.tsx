import type { Metadata } from "next";
import AccountPage from "@/components/account/AccountPage";

export const metadata: Metadata = {
  title: "Sổ địa chỉ — Mộc Gia",
  description: "Quản lý địa chỉ giao hàng trong tài khoản Mộc Gia của bạn.",
};

export default function Page() { return <AccountPage section="addresses" />; }
