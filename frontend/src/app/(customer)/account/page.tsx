import type { Metadata } from "next";
import AccountPage from "@/components/account/AccountPage";

export const metadata: Metadata = {
  title: "Tài khoản — Mộc Gia",
  description: "Không gian riêng để quản lý thông tin và địa chỉ của bạn tại Mộc Gia.",
};

export default function Page() { return <AccountPage section="overview" />; }
