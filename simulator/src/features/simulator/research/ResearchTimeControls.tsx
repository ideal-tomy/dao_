"use client";

import {
  ASOF_EXTENDED_OPTIONS,
  ASOF_SEGMENT_OPTIONS,
  asOfToDateLabel,
} from "../experience/dates";
import { useResearch } from "./ResearchProvider";

export function ResearchTimeControls({ showExtended = false }: { showExtended?: boolean }) {
  const { asOf, setAsOf } = useResearch();

  return (
    <section
      className="rounded-md border border-line bg-card p-3"
      aria-label="表示時点"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-[13px] font-bold text-text">表示日</p>
        <p className="text-[14px] font-bold tabular-nums text-text">
          {asOfToDateLabel(asOf)}
        </p>
      </div>

      <div
        className="mt-3 inline-flex flex-wrap gap-1 rounded-md border border-line bg-band p-0.5"
        role="tablist"
        aria-label="時点の選択"
      >
        {ASOF_SEGMENT_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            type="button"
            role="tab"
            aria-selected={asOf === opt.value}
            onClick={() => setAsOf(opt.value)}
            className={`min-h-11 min-w-11 rounded px-3 text-[12px] font-bold transition-colors ${
              asOf === opt.value
                ? "bg-card text-text shadow-sm"
                : "text-text hover:bg-card/80"
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      <div className="mt-3">
        <label
          htmlFor="research-month-slider"
          className="flex items-center justify-between text-[12px] font-semibold text-text"
        >
          <span>0〜6か月</span>
          <span className="tabular-nums">{asOf <= 6 ? asOf : 6}か月</span>
        </label>
        <input
          id="research-month-slider"
          type="range"
          min={0}
          max={6}
          step={1}
          value={asOf <= 6 ? asOf : 6}
          onChange={(e) => setAsOf(Number(e.target.value))}
          className="mt-2 h-2 w-full cursor-pointer accent-dark"
          aria-label="活動日からの経過月数"
        />
      </div>

      {showExtended ? (
        <div className="mt-3 flex flex-wrap gap-2">
          {ASOF_EXTENDED_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setAsOf(opt.value)}
              className={`min-h-11 rounded border px-3 text-[12px] font-bold transition-colors ${
                asOf === opt.value
                  ? "border-dark bg-select-bg text-text"
                  : "border-line bg-card text-text hover:bg-band"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      ) : null}

      {asOf >= 12 ? (
        <p className="mt-3 text-[12px] font-semibold leading-relaxed text-text">
          6か月後に確認した成果を表示しています。
        </p>
      ) : null}
    </section>
  );
}