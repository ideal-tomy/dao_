"use client";

import { formatPermilleAsPercent } from "./format";

export function EarlyShareSlider({
  permille,
  onChange,
}: {
  permille: number;
  onChange: (permille: number) => void;
}) {
  return (
    <div className="rounded-md border border-line bg-card p-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <label
          htmlFor="early-share"
          className="text-[14px] font-bold text-text"
        >
          活動の割合
        </label>
        <span className="text-[18px] font-bold tabular-nums text-text">
          {formatPermilleAsPercent(permille)}
        </span>
      </div>
      <input
        id="early-share"
        type="range"
        min={0}
        max={1000}
        step={50}
        value={permille}
        onChange={(e) => onChange(Number(e.target.value))}
        className="mt-4 h-2 w-full cursor-pointer accent-dark"
        aria-valuetext={formatPermilleAsPercent(permille)}
      />
      <p className="mt-2 text-[12px] font-semibold text-text">
        5%ずつ変更できます。残りが6か月後の成果の割合です。
      </p>
    </div>
  );
}