import type { Metadata } from "next";
import { Gowun_Dodum } from "next/font/google";
import "./globals.css";
import "./gratitude-lens.css";

// Gratitude Lens와 같은 한글 글꼴. next/font가 빌드할 때 받아 두므로 사용자는 Google에 접속하지 않는다
const gowun = Gowun_Dodum({ weight: "400", subsets: ["latin"], variable: "--font-gowun", display: "swap", preload: false });

export const metadata: Metadata = {
  title: "HL Journal",
  description: "A gratitude journal with room for hard days, too",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={gowun.variable}>
      <body className="gl">{children}</body>
    </html>
  );
}
