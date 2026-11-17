import type { Metadata } from "next";
import AccountPage from "@/components/account/AccountPage";

export const metadata: Metadata = {
  title: "Thông tin cá nhân — Mộc Gia",
  description: "Cập nhật thông tin cá nhân trong tài khoản Mộc Gia của bạn.",
};

export default function Page() { return <AccountPage section="profile" />; }
