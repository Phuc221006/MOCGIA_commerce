import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "M\u1ed9c Gia \u2014 M\u1ed9t kho\u1ea3ng y\u00ean \u0111\u1ec3 tr\u1edf v\u1ec1",
  description: "B\u1ea3n m\u1eabu thi\u1ebft k\u1ebf trang ch\u1ee7 M\u1ed9c Gia: n\u1ed9i th\u1ea5t v\u00e0 kh\u00f4ng gian s\u1ed1ng.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="vi"><body>{children}</body></html>;
}
