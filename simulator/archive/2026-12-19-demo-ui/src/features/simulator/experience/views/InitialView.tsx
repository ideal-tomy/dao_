"use client";

import { useLayoutEffect } from "react";
import Link from "next/link";
import { PERMILLE_FULL, useExperience } from "../ExperienceProvider";
import { SelectedPeople } from '../SelectedPeople';
import { FlowNav } from "../FlowNav";
import { formatSignedYen } from "../format";
import { interpretNetDiff } from "../interpret";
import { NetUtilityBars } from "../NetUtilityBars";

export function InitialView() {
  const { setAsOf, evaluateAt } = useExperience();

  useLayoutEffect(() => {
    setAsOf(0);
  }, [setAsOf]);

  const result = evaluateAt(PERMILLE_FULL, 0);
  const { message, className } = interpretNetDiff(result.compareNetUtilityBA);

  return (
    <>
      <FlowNav />
      <header className="mb-6">
        <p className="text-[12px] font-bold text-text">体験モード</p>
        <h1 className="font-mincho text-[28px] font-bold leading-[1.38] tracking-tight text-text sm:text-[34px]">
          当日の活動に基づく報酬
        </h1>
        <p className="mt-5 text-[15px] leading-[1.75] text-text">
          活動の点数だけで報酬を決めます。各自の報酬から活動費を引いた金額を比べます。
        </p>
      </header>
      <SelectedPeople result={result} />

      <section className="rounded-md border border-line bg-card p-4">
        <p className="text-[12px] font-bold text-text">活動費を引いた後の差（Bさん − Aさん）</p>
        <p className="mt-1 text-[26px] font-bold tabular-nums text-text">
          {formatSignedYen(result.compareNetUtilityBA)}
        </p>
        <p className={`mt-2 text-[13px] font-semibold ${className}`}>{message}</p>
        <p className="mt-4 text-[12px] font-semibold text-text">
          成果に応じた追加の支払いはありません。
        </p>
      </section>

      <section className="mt-8" aria-labelledby="initial-bars">
        <h2 id="initial-bars" className="text-[14px] font-bold text-text">
          差引額（活動100%）
        </h2>
        <div className="mt-3 rounded-md border border-line bg-card p-4">
          <NetUtilityBars participants={result.participants} />
        </div>
      </section>

      <div className="mt-10 flex flex-wrap gap-3">
        <Link
          href="/experience/compare"
          className="inline-flex min-h-12 items-center justify-center rounded-md bg-dark px-6 text-[14px] font-bold text-on-dark"
        >
          6か月後の報酬を比較する
        </Link>
      </div>
    </>
  );
}