import type { Metadata } from "next";
import AuthForm from "@/components/account/AuthForm";

export const metadata: Metadata = {
  title: "Đặt lại mật khẩu — Mộc Gia",
  description: "Chọn mật khẩu mới cho tài khoản Mộc Gia của bạn.",
};

export default function Page() { return <AuthForm page="reset-password" />; }
