import type { Metadata } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import "@/styles/globals.css";

const pretendard = localFont({
  src: "../../node_modules/pretendard/dist/web/variable/woff2/PretendardVariable.woff2",
  weight: "100 900",
  display: "swap",
  variable: "--font-pretendard",
});

export const metadata: Metadata = {
  title: {
    default: "패턴 카탈로그 | UI Pattern Lab",
    template: "%s | UI Pattern Lab",
  },
  description:
    "정적 컴포넌트와 인터랙티브 UI 패턴을 검색하고, 실제 예제와 React 코드를 확인하세요.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ko" suppressHydrationWarning className={pretendard.variable}>
      <body>{children}</body>
    </html>
  );
}
