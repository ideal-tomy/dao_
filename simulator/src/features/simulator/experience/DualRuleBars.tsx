"use client";

import type { EvaluationResult } from "@/domain";
import { PARTICIPANT_ORDER } from "./copy";
import { formatYen } from "./format";

export function DualRuleBars({
  baseline,
  staged,
}: {
  baseline: EvaluationResult;
  staged: EvaluationResult;
}) {
  const maxAbs = Math.max(
    1,
    ...PARTICIPANT_ORDER.flatMap((id) => {
      const b = baseline.participants.find((p) => p.participantId === id)!;
      const s = staged.participants.find((p) => p.participantId === id)!;
      return [Math.abs(b.netUtility), Math.abs(s.netUtility)];
    }),
  );

  return (
    <ul className="space-y-4" aria-label="二つのルールでの差引額">
      {PARTICIPANT_ORDER.map((id) => {
        const b = baseline.participants.find((p) => p.participantId === id)!;
        const s = staged.participants.find((p) => p.participantId === id)!;
        return (
          <li key={id}>
            <p className="text-[13px] font-bold text-text">
              {id}（{b.role}）
            </p>
            <div className="mt-2 space-y-1.5">
              {[
                { label: "活動100%", value: b.netUtility, className: "bg-dark" },
                {
                  label: `活動${staged.policy.earlyPermille / 10}%`,
                  value: s.netUtility,
                  className: "bg-link",
                },
              ].map((row) => (
                <div key={row.label} className="flex items-center gap-2">
                  <span className="w-16 shrink-0 text-[11px] font-bold text-text">
                    {row.label}
                  </span>
                  <div className="h-2 flex-1 overflow-hidden rounded bg-band">
                    <div
                      className={`h-full rounded ${row.className} motion-safe:transition-[width] motion-safe:duration-500 motion-safe:ease-[cubic-bezier(.2,.7,.2,1)] motion-reduce:transition-none`}
                      style={{
                        width: `${(Math.abs(row.value) / maxAbs) * 100}%`,
                      }}
                    />
                  </div>
                  <span className="w-20 shrink-0 text-right text-[12px] font-bold tabular-nums text-text">
                    {formatYen(row.value)}
                  </span>
                </div>
              ))}
            </div>
          </li>
        );
      })}
    </ul>
  );
}