import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

const notoSerifDisplay = localFont({
  src: [
    {
      path: "./fonts/noto-serif-display-vietnamese-400-normal.woff2",
      weight: "400 700",
      style: "normal",
    },
    {
      path: "./fonts/noto-serif-display-latin-400-normal.woff2",
      weight: "400 700",
      style: "normal",
    },
    {
      path: "./fonts/noto-serif-display-vietnamese-400-italic.woff2",
      weight: "400 700",
      style: "italic",
    },
    {
      path: "./fonts/noto-serif-display-latin-400-italic.woff2",
      weight: "400 700",
      style: "italic",
    },
  ],
  variable: "--font-serif",
  display: "swap",
});

const beVietnamPro = localFont({
  src: [
    {
      path: "./fonts/be-vietnam-pro-vietnamese-400-normal.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "./fonts/be-vietnam-pro-latin-400-normal.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "./fonts/be-vietnam-pro-vietnamese-400-italic.woff2",
      weight: "400",
      style: "italic",
    },
    {
      path: "./fonts/be-vietnam-pro-latin-400-italic.woff2",
      weight: "400",
      style: "italic",
    },
    {
      path: "./fonts/be-vietnam-pro-vietnamese-500-normal.woff2",
      weight: "500",
      style: "normal",
    },
    {
      path: "./fonts/be-vietnam-pro-latin-500-normal.woff2",
      weight: "500",
      style: "normal",
    },
    {
      path: "./fonts/be-vietnam-pro-vietnamese-600-normal.woff2",
      weight: "600",
      style: "normal",
    },
    {
      path: "./fonts/be-vietnam-pro-latin-600-normal.woff2",
      weight: "600",
      style: "normal",
    },
    {
      path: "./fonts/be-vietnam-pro-vietnamese-700-normal.woff2",
      weight: "700",
      style: "normal",
    },
    {
      path: "./fonts/be-vietnam-pro-latin-700-normal.woff2",
      weight: "700",
      style: "normal",
    },
  ],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Mộc Gia — Một khoảng yên để trở về",
  description: "Bản mẫu thiết kế trang chủ Mộc Gia: nội thất và không gian sống.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi" className={`${notoSerifDisplay.variable} ${beVietnamPro.variable}`}>
      <body>{children}</body>
    </html>
  );
}
