import type { Metadata } from "next";
import { Noto_Sans_JP, Shippori_Mincho } from "next/font/google";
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
  title: "貢献度測定｜記録の時系列",
  description: "行動と後日の成果を、時点ごとに確認する画面です。",
};

const criticalThemeCss = `
:root {
  --text: #18232b;
  --link: #005445;
  --danger: #862820;
  --on-dark: #ffffff;
  --canvas: #fbfcf8;
  --card: #ffffff;
  --line: #cbd8d1;
  --select-bg: #e0f3e9;
}
body {
  background: var(--canvas);
  color: var(--text);
}
`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ja"
      className={`h-full antialiased ${notoSansJp.variable} ${shipporiMincho.variable}`}
    >
      <head>
        <style dangerouslySetInnerHTML={{ __html: criticalThemeCss }} />
      </head>
      <body
        className="flex min-h-full flex-col bg-canvas font-sans text-text"
        style={{ color: "#18232B", backgroundColor: "#FBFCF8" }}
      >
        <div className="flex min-h-full flex-1 flex-col">{children}</div>
      </body>
    </html>
  );
}
