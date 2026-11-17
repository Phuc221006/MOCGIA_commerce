import type { Metadata } from "next";
import AuthForm from "@/components/account/AuthForm";

export const metadata: Metadata = {
  title: "Quên mật khẩu — Mộc Gia",
  description: "Nhận hướng dẫn đặt lại mật khẩu tài khoản Mộc Gia.",
};

export default function Page() { return <AuthForm page="forgot-password" />; }
