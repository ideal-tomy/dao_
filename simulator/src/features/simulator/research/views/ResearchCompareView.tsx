"use client";

import { commonLabels } from "@/features/simulator/labels";
import { DualRuleBars } from "../../experience/DualRuleBars";
import { formatSignedYen } from "../../experience/format";
import { interpretNetDiff } from "../../experience/interpret";
import { BurdenPanel } from "../BurdenPanel";
import { ResearchCompareTable } from "../ResearchCompareTable";
import { ResearchTimeControls } from "../ResearchTimeControls";
import { useResearch } from "../ResearchProvider";

export function ResearchCompareView() {
  const { baselineResult, stagedResult } = useResearch();
  const ba = interpretNetDiff(stagedResult.compareNetUtilityBA);

  return (
    <div className="space-y-4">
      <header>
        <p className="text-[12px] font-bold text-text">研究モード</p>
        <h1 className="text-[18px] font-bold leading-[1.35] text-text">
          {commonLabels.compare}
        </h1>
      </header>

      <ResearchTimeControls showExtended />

      <section className="rounded-md border border-line bg-card p-3">
        <p className="text-[12px] font-bold text-text">活動費を引いた後の差（Bさん − Aさん）</p>
        <p className="text-[26px] font-bold tabular-nums text-text">
          {formatSignedYen(stagedResult.compareNetUtilityBA)}
        </p>
        <p className="text-[12px] font-semibold tabular-nums text-text">
          活動100% {formatSignedYen(baselineResult.compareNetUtilityBA)}
        </p>
        <p className={`mt-1 text-[13px] font-semibold ${ba.className}`}>
          {ba.message}
        </p>
      </section>

      <BurdenPanel />

      <section aria-labelledby="research-bars">
        <h2 id="research-bars" className="text-[14px] font-bold text-text">
          参加者ごとの差引額
        </h2>
        <div className="mt-2 rounded-md border border-line bg-card p-3">
          <DualRuleBars baseline={baselineResult} staged={stagedResult} />
        </div>
      </section>

      <ResearchCompareTable />

      <p className="text-[12px] font-semibold text-text">
        差引額は支払済みの報酬から活動費を引いた金額です。差がプラスならBさん、マイナスならAさんの方が多くなります。
      </p>
    </div>
  );
}