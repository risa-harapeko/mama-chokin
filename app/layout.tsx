import type { Metadata } from "next";
import { Zen_Maru_Gothic } from "next/font/google";
import TabBar from "@/components/TabBar";
import "./globals.css";

// subsets は先読みする範囲。日本語の文字は、使う分だけ後から読み込まれる
const font = Zen_Maru_Gothic({
  weight: ["400", "500", "700"],
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "できた貯金箱",
  description: "できたことをボタン1つで貯めて、今週を振り返る",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ja" className={font.className}>
      <body>
        {/* 下のタブに隠れないように、下の余白を広くとる */}
        <main className="mx-auto max-w-md px-5 pt-8 pb-28 wrap-anywhere">
          {children}
        </main>
        <TabBar />
      </body>
    </html>
  );
}
