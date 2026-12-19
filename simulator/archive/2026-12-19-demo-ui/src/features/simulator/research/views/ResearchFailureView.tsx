"use client";

import { DATA_VARIANT_OPTIONS } from "../variants";
import { formatSignedYen } from "../../experience/format";
import { BehaviorAdaptationField } from "../BehaviorAdaptationField";
import { useResearch } from "../ResearchProvider";
import type { SkillTransferDataVariant } from "@/scenarios/variants";

export function ResearchFailureView() {
  const { dataVariant, setDataVariant, stagedResult } = useResearch();

  return (
    <div className="space-y-4">
      <header>
        <p className="text-[12px] font-bold text-text">研究モード</p>
        <h1 className="text-[18px] font-bold leading-[1.35] text-text">
          検証シナリオ
        </h1>
        <p className="mt-2 text-[13px] leading-relaxed text-text">
          成果の点数を変えて、6か月後の差引額を比べます。現在の配分設定で試算します。
        </p>
      </header>

      <ul className="space-y-2">
        {DATA_VARIANT_OPTIONS.map((opt) => {
          const active = dataVariant === opt.id;
          const preview = stagedResult.compareNetUtilityBA;
          return (
            <li key={opt.id}>
              <button
                type="button"
                onClick={() => setDataVariant(opt.id as SkillTransferDataVariant)}
                className={`flex w-full flex-col rounded-md border px-4 py-3 text-left ${
                  active
                    ? "border-dark bg-select-bg"
                    : "border-line bg-card hover:bg-band"
                }`}
              >
                <span className="text-[14px] font-bold text-text">
                  {opt.label}
                </span>
                <span className="mt-1 text-[12px] font-semibold text-text">
                  {opt.description}
                </span>
                {active ? (
                  <span className="mt-2 text-[13px] font-bold tabular-nums text-text">
                    6か月後の活動費を引いた後の差（Bさん − Aさん） {formatSignedYen(preview)}
                  </span>
                ) : null}
              </button>
            </li>
          );
        })}
      </ul>

      <BehaviorAdaptationField />

      <p className="text-[12px] font-semibold text-text">
        Dさんの相互評価は、評価者同士の関係を確認する必要があります。
      </p>
    </div>
  );
}