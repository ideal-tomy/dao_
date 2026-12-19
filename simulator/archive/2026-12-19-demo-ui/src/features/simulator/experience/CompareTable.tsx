"use client";

import type { EvaluationResult } from "@/domain";
import { PARTICIPANT_ORDER } from "./copy";
import { formatYen } from "./format";
import { hasLatePhase, lateCellLabel } from "./ledgerDisplay";

function lineAmount(
  result: EvaluationResult,
  id: string,
  phase: "early" | "late",
): number | null {
  const p = result.participants.find((x) => x.participantId === id);
  const line = p?.lines.find((l) => l.phase === phase);
  if (!line) {
    return null;
  }
  if (line.status === "settled") {
    return line.paidAmount;
  }
  return null;
}

function lateDisplay(
  result: EvaluationResult,
  id: string,
  earlyPermille: number,
): string {
  if (!hasLatePhase(earlyPermille)) {
    return "成果分なし";
  }
  const p = result.participants.find((x) => x.participantId === id);
  const line = p?.lines.find((l) => l.phase === "late");
  if (!line) {
    return "—";
  }
  if (line.status === "settled") {
    return formatYen(line.paidAmount);
  }
  const label = lateCellLabel(line);
  if (label === "0円") {
    return "0円";
  }
  return label;
}

export function CompareTable({
  baseline,
  staged,
}: {
  baseline: EvaluationResult;
  staged: EvaluationResult;
}) {
  return (
    <div className="hidden overflow-x-auto rounded-md border border-line bg-card md:block">
      <table className="w-full border-collapse text-left text-[13px]">
        <thead className="bg-band text-[12px] font-bold text-text">
          <tr className="border-b border-line">
            <th className="px-3 py-2">参加者</th>
            <th className="px-3 py-2">活動100%・活動分</th>
            <th className="px-3 py-2">活動100%・差引額</th>
            <th className="px-3 py-2">活動30%・活動分</th>
            <th className="px-3 py-2">活動30%・成果分</th>
            <th className="px-3 py-2">活動30%・合計</th>
            <th className="px-3 py-2">活動30%・差引額</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {PARTICIPANT_ORDER.map((id) => {
            const b = baseline.participants.find((p) => p.participantId === id)!;
            const s = staged.participants.find((p) => p.participantId === id)!;
            const earlyB = lineAmount(baseline, id, "early") ?? 0;
            const earlyS = lineAmount(staged, id, "early") ?? 0;
            return (
              <tr key={id}>
                <td className="px-3 py-2 font-bold text-text">{id}</td>
                <td className="px-3 py-2 tabular-nums text-text">
                  {formatYen(earlyB)}
                </td>
                <td className="px-3 py-2 tabular-nums font-bold text-text">
                  {formatYen(b.netUtility)}
                </td>
                <td className="px-3 py-2 tabular-nums text-text">
                  {formatYen(earlyS)}
                </td>
                <td className="px-3 py-2 text-text">
                  {lateDisplay(staged, id, staged.policy.earlyPermille)}
                </td>
                <td className="px-3 py-2 tabular-nums text-text">
                  {formatYen(s.settledTotal)}
                </td>
                <td className="px-3 py-2 tabular-nums font-bold text-text">
                  {formatYen(s.netUtility)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}