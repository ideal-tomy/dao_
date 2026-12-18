"use client";

import { useLayoutEffect } from "react";
import Link from "next/link";
import { PERMILLE_FULL, useExperience } from "../ExperienceProvider";
import { DualRuleBars } from "../DualRuleBars";
import { EarlyShareSlider } from "../EarlyShareSlider";
import { SelectedPeople } from '../SelectedPeople';
import { FlowNav } from "../FlowNav";
import { formatSignedYen } from "../format";
import { interpretNetDiff } from "../interpret";
import { ScenarioConstants } from "../ScenarioConstants";
import { TimeControls } from "../TimeControls";

export function AdjustView() {
  const { asOf, setAsOf, adjustPermille, setAdjustPermille, evaluateAt } =
    useExperience();

  useLayoutEffect(() => {
    setAsOf(6);
  }, [setAsOf]);

  const baseline = evaluateAt(PERMILLE_FULL, asOf);
  const adjusted = evaluateAt(adjustPermille, asOf);
  const { message, className } = interpretNetDiff(adjusted.compareNetUtilityBA);

  return (
    <>
      <FlowNav />
      <header className="mb-6">
        <p className="text-[12px] font-bold text-text">体験モード</p>
        <h1 className="font-mincho text-[28px] font-bold leading-[1.38] tracking-tight text-text sm:text-[34px]">
          報酬の配分設定
        </h1>
        <p className="mt-5 text-[15px] leading-[1.75] text-text">
          活動の割合を上げると、成果の割合が下がります。変更すると5人の報酬が更新されます。
        </p>
      </header>
      <SelectedPeople result={adjusted} baseline={baseline} />

      <TimeControls />

      <div className="mt-6 space-y-4">
        <EarlyShareSlider
          permille={adjustPermille}
          onChange={setAdjustPermille}
        />
        <ScenarioConstants />
      </div>

      <section className="mt-8 rounded-md border border-line bg-card p-4">
        <p className="text-[12px] font-bold text-text">
          活動費を引いた後の差（Bさん − Aさん）
        </p>
        <p className="mt-1 text-[26px] font-bold tabular-nums text-text">
          {formatSignedYen(adjusted.compareNetUtilityBA)}
        </p>
        <p className="mt-1 text-[12px] font-semibold tabular-nums text-text">
          活動100%のとき {formatSignedYen(baseline.compareNetUtilityBA)}
        </p>
        <p className={`mt-2 text-[13px] font-semibold ${className}`}>{message}</p>
        {adjustPermille === PERMILLE_FULL ? (
          <p className="mt-3 text-[12px] font-semibold text-text">
            成果に応じた追加の支払いはありません。
          </p>
        ) : null}
      </section>

      <section className="mt-8" aria-labelledby="adjust-bars">
        <h2 id="adjust-bars" className="text-[14px] font-bold text-text">
          活動だけの場合と設定後の差引額
        </h2>
        <div className="mt-3 rounded-md border border-line bg-card p-4">
          <DualRuleBars baseline={baseline} staged={adjusted} />
        </div>
      </section>

      <div className="mt-10 flex flex-wrap gap-3">
        <Link
          href="/"
          className="inline-flex min-h-12 items-center justify-center rounded-md border border-line bg-card px-6 text-[14px] font-bold text-text"
        >
          最初の画面に戻る
        </Link>
      </div>
    </>
  );
}