import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "INNOWAVE | AI 행사 기획 자동화",
  description: "스포츠 MICE AI 자동 견적·기획 플랫폼 — 90시간 → 1시간",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" className="h-full antialiased">
      <head>
        <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css"
        />
      </head>
      <body className="min-h-full font-sans bg-slate-50">
        {children}
      </body>
    </html>
  );
}
