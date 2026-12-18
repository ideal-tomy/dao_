import type { Metadata } from "next";
import { Noto_Sans_JP, Shippori_Mincho } from "next/font/google";
import { MvpDisclaimer } from "@/components/MvpDisclaimer";
import "./globals.css";

const notoSansJp = Noto_Sans_JP({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-noto-sans-jp",
  display: "swap",
});

const shipporiMincho = Shippori_Mincho({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-shippori-mincho",
  display: "swap",
});

export const metadata: Metadata = {
  title: "貢献の見える化｜経営者向けシミュレーター",
  description:
    "5人の活動と6か月後の成果をもとに、評価の割合で報酬がどう変わるかを試算できます。",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ja"
      className={`h-full antialiased ${notoSansJp.variable} ${shipporiMincho.variable}`}
    >
      <body className="flex min-h-full flex-col bg-canvas font-sans text-text">
        <div className="flex min-h-full flex-1 flex-col">{children}</div>
        <MvpDisclaimer />
      </body>
    </html>
  );
}