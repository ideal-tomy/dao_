"use client";

import type { AsOfMonth } from "@/domain";
import { STORY_ASOF_STEPS, storyAsOfLabel } from "./confirmation";

export function TimeStrip({
  asOf,
  onSelect,
}: {
  asOf: AsOfMonth;
  onSelect: (month: AsOfMonth) => void;
}) {
  return (
    <section
      className="rounded-md border border-line bg-card p-3"
      aria-label="成果を確認する時点"
    >
      <p className="text-[13px] font-bold text-text">表示時点</p>
      <ol className="mt-3 flex flex-wrap gap-2">
        {STORY_ASOF_STEPS.map((step) => {
          const active = asOf === step;
          const past = asOf > step;
          return (
            <li key={step}>
              <button
                type="button"
                onClick={() => onSelect(step)}
                className={`min-h-11 rounded-md border px-3 text-[12px] font-bold ${
                  active
                    ? "border-dark bg-dark text-on-dark"
                    : past
                      ? "border-link bg-select-bg text-text"
                      : "border-line bg-card text-text hover:bg-band"
                }`}
              >
                {storyAsOfLabel(step)}
              </button>
            </li>
          );
        })}
      </ol>
      {asOf >= 12 ? (
        <p className="mt-3 text-[13px] font-semibold leading-relaxed text-text">
          6か月後に確認した成果を表示しています。
        </p>
      ) : null}
    </section>
  );
}
