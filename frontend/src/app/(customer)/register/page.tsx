import type { Metadata } from "next";
import AuthForm from "@/components/account/AuthForm";

export const metadata: Metadata = {
  title: "Tạo tài khoản — Mộc Gia",
  description: "Tạo tài khoản Mộc Gia để lưu thông tin cho những lần ghé thăm sau.",
};

export default function Page() { return <AuthForm page="register" />; }
