"use client";

import { formatYen } from "./format";
import { useExperience } from "./ExperienceProvider";

export function ScenarioConstants() {
  const { scenario } = useExperience();

  return (
    <dl className="grid gap-2 rounded-md border border-line bg-band p-3 text-[12px] sm:grid-cols-3">
      <div>
        <dt className="font-bold text-text">1点あたりの報酬</dt>
        <dd className="mt-0.5 font-semibold tabular-nums text-text">
          {formatYen(scenario.ratePerPoint)}
        </dd>
      </div>
      <div>
        <dt className="font-bold text-text">成果の確認時期</dt>
        <dd className="mt-0.5 font-semibold tabular-nums text-text">
          {scenario.outcomeObservationMonth}か月後
        </dd>
      </div>
      <div>
        <dt className="font-bold text-text">報酬の予算</dt>
        <dd className="mt-0.5 font-semibold tabular-nums text-text">
          {formatYen(scenario.poolBudget)}
        </dd>
      </div>
    </dl>
  );
}