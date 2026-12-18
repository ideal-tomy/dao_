"use client";

import { commonLabels } from "@/features/simulator/labels";
import { useLayoutEffect } from "react";
import Link from "next/link";
import { PERMILLE_FULL, useExperience } from "../ExperienceProvider";
import { CompareBlocks } from "../CompareBlocks";
import { CompareTable } from "../CompareTable";
import { DualRuleBars } from "../DualRuleBars";
import { SelectedPeople } from '../SelectedPeople';
import { FlowNav } from "../FlowNav";
import { formatSignedYen } from "../format";
import { interpretNetDiff } from "../interpret";
import { TimeControls } from "../TimeControls";

const STAGED_PERMILLE = 300;

export function CompareView() {
  const { asOf, setAsOf, evaluateAt } = useExperience();

  useLayoutEffect(() => {
    setAsOf(6);
  }, [setAsOf]);

  const baseline = evaluateAt(PERMILLE_FULL, asOf);
  const staged = evaluateAt(STAGED_PERMILLE, asOf);
  const baInterp = interpretNetDiff(staged.compareNetUtilityBA);
  const daInterp = interpretNetDiff(staged.compareNetUtilityDA, "D");

  return (
    <>
      <FlowNav />
      <header className="mb-6">
        <p className="text-[12px] font-bold text-text">体験モード</p>
        <h1 className="font-mincho text-[28px] font-bold leading-[1.38] tracking-tight text-text sm:text-[34px]">
          {commonLabels.compare}
        </h1>
        <p className="mt-5 text-[15px] leading-[1.75] text-text">
          活動だけで決める場合と、活動を30%、成果を70%として計算する場合を比べます。成果分は6か月後に確定します。
        </p>
      </header>
      <SelectedPeople result={staged} baseline={baseline} />

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-start">
        <TimeControls />
        <div className="flex flex-wrap gap-2 lg:flex-col">
          <span className="rounded-md border border-dark bg-dark px-3 py-2 text-[12px] font-bold text-on-dark">
            活動100%
          </span>
          <span className="rounded-md border border-link bg-select-bg px-3 py-2 text-[12px] font-bold text-text">
            活動30%
          </span>
        </div>
      </div>

      <section className="mt-8 grid gap-4 md:grid-cols-2">
        <div className="rounded-md border border-line bg-card p-4">
          <p className="text-[12px] font-bold text-text">活動費を引いた後の差（Bさん − Aさん、活動30%）</p>
          <p className="mt-1 text-[22px] font-bold tabular-nums text-text">
            {formatSignedYen(staged.compareNetUtilityBA)}
          </p>
          <p className="mt-1 text-[12px] font-semibold tabular-nums text-text">
            活動100%の場合 {formatSignedYen(baseline.compareNetUtilityBA)}
          </p>
          <p className={`mt-2 text-[13px] font-semibold ${baInterp.className}`}>
            {baInterp.message}
          </p>
        </div>
        <div className="rounded-md border border-line bg-card p-4">
          <p className="text-[12px] font-bold text-text">活動費を引いた後の差（Dさん − Aさん、活動30%）</p>
          <p className="mt-1 text-[22px] font-bold tabular-nums text-text">
            {formatSignedYen(staged.compareNetUtilityDA)}
          </p>
          <p className="mt-1 text-[12px] font-semibold tabular-nums text-text">
            活動100%の場合 {formatSignedYen(baseline.compareNetUtilityDA)}
          </p>
          <p className={`mt-2 text-[13px] font-semibold ${daInterp.className}`}>
            {daInterp.message}
          </p>
        </div>
      </section>

      <section className="mt-8" aria-labelledby="dual-bars">
        <h2 id="dual-bars" className="text-[14px] font-bold text-text">
          活動費を引いた後の金額
        </h2>
        <div className="mt-3 rounded-md border border-line bg-card p-4">
          <DualRuleBars baseline={baseline} staged={staged} />
        </div>
      </section>

      <section className="mt-8" aria-labelledby="compare-table">
        <h2 id="compare-table" className="text-[14px] font-bold text-text">
          5人の内訳
        </h2>
        <div className="mt-3">
          <CompareBlocks baseline={baseline} staged={staged} />
          <CompareTable baseline={baseline} staged={staged} />
        </div>
        <p className="mt-3 text-[12px] font-semibold leading-relaxed text-text">
          差引額は、支払済みの報酬から活動費を引いた金額です。
        </p>
      </section>

      <div className="mt-10 flex flex-wrap gap-3">
        <Link
          href="/experience/adjust"
          className="inline-flex min-h-12 items-center justify-center rounded-md bg-dark px-6 text-[14px] font-bold text-on-dark"
        >
          配分の割合を変える
        </Link>
      </div>
    </>
  );
}