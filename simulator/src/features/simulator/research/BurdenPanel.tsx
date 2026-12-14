"use client";

import { paymentLabels } from "@/features/simulator/labels";
import { formatYen } from "../experience/format";
import { computeEvaluatorBurden } from "./burden";
import { useResearch } from "./ResearchProvider";

export function BurdenPanel() {
  const { stagedResult } = useResearch();
  const burden = computeEvaluatorBurden(stagedResult);

  return (
    <section
      className="rounded-md border border-line bg-card p-3"
      aria-labelledby="burden-heading"
    >
      <h2 id="burden-heading" className="text-[14px] font-bold text-text">
        確認が必要な項目と予算
      </h2>
      <dl className="mt-3 grid gap-2 text-[13px] sm:grid-cols-3">
        <div className="rounded border border-line bg-band p-2">
          <dt className="text-[12px] font-bold text-text">{paymentLabels.pending}</dt>
          <dd className="mt-1 font-bold tabular-nums text-text">
            {burden.pendingCount}件
          </dd>
        </div>
        <div className="rounded border border-line bg-band p-2">
          <dt className="text-[12px] font-bold text-text">根拠の確認が必要な評価</dt>
          <dd className="mt-1 font-bold tabular-nums text-text">
            {burden.verificationRequiredCount}件
          </dd>
        </div>
        <div className="rounded border border-line bg-band p-2">
          <dt className="text-[12px] font-bold text-text">予算残高</dt>
          <dd className="mt-1 font-bold tabular-nums text-text">
            {formatYen(burden.poolRemaining)}
          </dd>
        </div>
      </dl>
      <p className="mt-3 text-[12px] font-semibold text-text">
        金額が未確定の報酬は差引額に含みません。
      </p>
    </section>
  );
}