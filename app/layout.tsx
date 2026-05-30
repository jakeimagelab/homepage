import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "홈페이지 제작 편집기",
  description: "병원 홈페이지 제작 내용을 직접 편집하고 미리보는 웹 편집기입니다.",
  robots: {
    index: false,
    follow: false
  }
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
