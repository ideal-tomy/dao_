"use client";

import { EarlyShareSlider } from "../../experience/EarlyShareSlider";
import { formatYen } from "../../experience/format";
import { BehaviorAdaptationField } from "../BehaviorAdaptationField";
import { useResearch } from "../ResearchProvider";

export function ResearchRulesView() {
  const {
    earlyPermille,
    setEarlyPermille,
    ratePerPoint,
    setRatePerPoint,
    poolBudget,
    setPoolBudget,
    proxyPointsCap,
    setProxyPointsCap,
    ruleVersionId,
    parentRuleVersionId,
  } = useResearch();

  return (
    <div className="space-y-4">
      <header>
        <p className="text-[12px] font-bold text-text">研究モード</p>
        <h1 className="text-[18px] font-bold leading-[1.35] text-text">
          評価ルールの設定
        </h1>
        <p className="mt-2 text-[13px] text-text">
          ルール番号 {ruleVersionId}
          {parentRuleVersionId ? `（変更前 ${parentRuleVersionId}）` : ""}
        </p>
      </header>

      <EarlyShareSlider permille={earlyPermille} onChange={setEarlyPermille} />

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block rounded-md border border-line bg-card p-3 text-[13px]">
          <span className="font-bold text-text">1点あたりの金額（円）</span>
          <input
            type="number"
            min={1}
            max={100}
            step={1}
            value={ratePerPoint}
            onChange={(e) => setRatePerPoint(Number(e.target.value))}
            className="mt-2 w-full rounded border border-[#9CA3AF] bg-card px-3 py-2 font-bold tabular-nums text-text focus:border-link focus:outline focus:outline-2 focus:outline-link/30"
          />
        </label>
        <label className="block rounded-md border border-line bg-card p-3 text-[13px]">
          <span className="font-bold text-text">報酬の予算（円）</span>
          <input
            type="number"
            min={0}
            step={100}
            value={poolBudget}
            onChange={(e) => setPoolBudget(Number(e.target.value))}
            className="mt-2 w-full rounded border border-[#9CA3AF] bg-card px-3 py-2 font-bold tabular-nums text-text focus:border-link focus:outline focus:outline-2 focus:outline-link/30"
          />
        </label>
      </div>

      <fieldset className="rounded-md border border-line bg-card p-3">
        <legend className="px-1 text-[13px] font-bold text-text">
          活動の点数の上限
        </legend>
        <div className="mt-2 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setProxyPointsCap(null)}
            className={`min-h-11 rounded-md border px-4 text-[12px] font-bold ${
              proxyPointsCap === null
                ? "border-dark bg-select-bg text-text"
                : "border-line bg-card text-text"
            }`}
          >
            上限なし
          </button>
          <button
            type="button"
            onClick={() => setProxyPointsCap(60)}
            className={`min-h-11 rounded-md border px-4 text-[12px] font-bold ${
              proxyPointsCap === 60
                ? "border-dark bg-select-bg text-text"
                : "border-line bg-card text-text"
            }`}
          >
            60点
          </button>
        </div>
        <p className="mt-2 text-[12px] font-semibold text-text">
          上限は活動の点数だけに適用されます。
        </p>
      </fieldset>

      <BehaviorAdaptationField />

      <p className="text-[12px] font-semibold text-text">
        予算不足の例を試すには、予算を{" "}
        {formatYen(1000)} に設定してください。
      </p>
    </div>
  );
}