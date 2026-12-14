"use client";

import Link from "next/link";
import { FlowNav } from "../FlowNav";
import { ParticipantActivityList } from "../ParticipantActivityList";
import { TimeControls } from "../TimeControls";

export function ActivityView() {
  return (
    <>
      <FlowNav />
      <header className="mb-6">
        <p className="text-[12px] font-bold text-text">体験モード</p>
        <h1 className="font-mincho text-[28px] font-bold leading-[1.38] tracking-tight text-text sm:text-[34px]">
          活動記録
        </h1>
        <p className="mt-5 max-w-[40rem] text-[15px] leading-[1.75] text-text">
          当日の活動を点数で示します。報酬から活動にかかった費用を引くと、手元に残る金額が分かります。
        </p>
      </header>

      <TimeControls showExtended />

      <section className="mt-8" aria-labelledby="activity-list-heading">
        <h2
          id="activity-list-heading"
          className="text-[14px] font-bold text-text"
        >
          5人の活動と費用
        </h2>
        <div className="mt-3">
          <ParticipantActivityList />
        </div>
      </section>

      <div className="mt-10 flex flex-wrap gap-3">
        <Link
          href="/experience/initial"
          className="inline-flex min-h-12 items-center justify-center rounded-md bg-dark px-6 text-[14px] font-bold text-on-dark"
        >
          当日の報酬を見る
        </Link>
      </div>
    </>
  );
}