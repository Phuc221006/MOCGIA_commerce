import type { Metadata } from "next";
import AuthForm from "@/components/account/AuthForm";

export const metadata: Metadata = {
  title: "Xác nhận email — Mộc Gia",
  description: "Xác nhận email để hoàn tất tạo tài khoản Mộc Gia.",
};

export default function Page() { return <AuthForm page="verify-email" />; }
