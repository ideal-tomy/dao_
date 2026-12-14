"use client";

import type { ParticipantEvaluation } from "@/domain";
import { PARTICIPANT_ORDER } from "./copy";
import { formatYen } from "./format";

export function NetUtilityBars({
  participants,
  barClassName = "bg-dark",
}: {
  participants: ParticipantEvaluation[];
  barClassName?: string;
}) {
  const ordered = PARTICIPANT_ORDER.map(
    (id) => participants.find((p) => p.participantId === id)!,
  );
  const maxAbs = Math.max(
    1,
    ...ordered.map((p) => Math.abs(p.netUtility)),
  );

  return (
    <ul className="space-y-3" aria-label="差引額の比較">
      {ordered.map((p) => {
        const width = (Math.abs(p.netUtility) / maxAbs) * 100;
        return (
          <li key={p.participantId}>
            <div className="flex items-baseline justify-between gap-2 text-[13px]">
              <span className="font-bold text-text">
                {p.participantId}（{p.role}）
              </span>
              <span className="shrink-0 font-bold tabular-nums text-text">
                {formatYen(p.netUtility)}
              </span>
            </div>
            <div className="mt-1 h-2 overflow-hidden rounded bg-band">
              <div
                className={`bar-fill h-full rounded ${barClassName} motion-safe:transition-[width] motion-safe:duration-500 motion-safe:ease-[cubic-bezier(.2,.7,.2,1)] motion-reduce:transition-none`}
                style={{ width: `${width}%` }}
              />
            </div>
          </li>
        );
      })}
    </ul>
  );
}