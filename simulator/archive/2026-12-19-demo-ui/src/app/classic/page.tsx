import Link from "next/link";
import {
  TodayVsLaterDiagram,
  YouAndPeopleDiagram,
} from "@/features/simulator/story/EntryDiagrams";

export default function Home() {
  return (
    <>
      <header className="sim-header flex items-center justify-between">
        <b>貢献の見える化</b>
        <Link href="/">最初の画面へ</Link>
      </header>
      <main className="mx-auto flex w-full max-w-[1180px] flex-1 flex-col px-4 py-10 sm:px-6 lg:px-8 lg:py-16">
        <p className="text-[12px] font-bold tracking-wide text-text">
          架空の事例
        </p>

        <div className="mt-4 h-[2px] w-6 bg-link" aria-hidden />

        <h1 className="mt-5 max-w-[28rem] text-[28px] font-bold leading-[1.38] tracking-tight text-text sm:text-[34px] lg:text-[38px]">
          5人の活動と報酬のシミュレーション
        </h1>

        <p className="mt-5 max-w-[40rem] text-[15px] leading-[1.85] text-text">
          技術を教えた人と、活動を多く記録した人。どちらに報酬を渡したいですか？
          当日の記録から候補を選び、6か月後の成果を含めると報酬がどう変わるか確かめます。
        </p>

        <div className="mt-8 space-y-4">
          <YouAndPeopleDiagram />
          <TodayVsLaterDiagram />
        </div>

        <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:items-center">
          <Link
            href="/story/people"
            className="inline-flex min-h-[52px] items-center justify-center rounded-md bg-dark px-8 text-[14px] font-bold text-on-dark"
          >
            5人の活動を見る
          </Link>
          <Link
            href="/research/compare"
            className="text-[14px] font-bold text-link underline-offset-2 hover:underline"
          >
            研究モードで報酬を比較する
          </Link>
        </div>
      </main>
    </>
  );
}
