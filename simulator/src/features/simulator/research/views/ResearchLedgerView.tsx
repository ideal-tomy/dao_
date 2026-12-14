"use client";

import { ResearchLedger } from "../ResearchLedger";
import { ResearchTimeControls } from "../ResearchTimeControls";
import { BurdenPanel } from "../BurdenPanel";

export function ResearchLedgerView() {
  return (
    <div className="space-y-4">
      <header>
        <p className="text-[12px] font-bold text-text">研究モード</p>
        <h1 className="text-[18px] font-bold leading-[1.35] text-text">
          報酬の支払い状況
        </h1>
      </header>
      <ResearchTimeControls />
      <BurdenPanel />
      <ResearchLedger />
    </div>
  );
}