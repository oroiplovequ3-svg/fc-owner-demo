import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "한끼분식 점주 — 내 매장 관리",
  description:
    "한끼분식 가맹점주가 내 매장의 계약·서류 제출·QSC 점검·시정조치·본사 공문을 한 화면에서 확인하는 점주 전용 데모 앱",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0d111a",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body className="min-h-screen font-sans">{children}</body>
    </html>
  );
}
