import type { Metadata } from "next";
import AuthForm from "@/components/account/AuthForm";

export const metadata: Metadata = {
  title: "Đăng nhập — Mộc Gia",
  description: "Đăng nhập vào tài khoản Mộc Gia để quản lý thông tin và địa chỉ của bạn.",
};

export default function Page() { return <AuthForm page="login" />; }
