"use client";

import { paymentLabels } from "@/features/simulator/labels";
import type { EvaluationResult } from "@/domain";
import { PARTICIPANT_ORDER } from "../experience/copy";
import { formatYen } from "../experience/format";
import { hasLatePhase, lateCellLabel } from "../experience/ledgerDisplay";
import { evidenceNoteForParticipant } from "./evidence";
import { useResearch } from "./ResearchProvider";

import { researchLabels } from "./labels";

function strategyLabel(
  labels: Record<string, string>,
  id: string,
): string {
  return researchLabels[labels[id] ?? ""] ?? "分類なし";
}

function lineAmount(
  result: EvaluationResult,
  id: string,
  phase: "early" | "late",
): string {
  const p = result.participants.find((x) => x.participantId === id);
  const line = p?.lines.find((l) => l.phase === phase);
  if (!line) {
    return "—";
  }
  if (line.status === "settled") {
    return formatYen(line.paidAmount);
  }
  if (line.status === "pending") {
    return paymentLabels.pending;
  }
  if (line.status === "unallocated") {
    return paymentLabels.unallocated;
  }
  return "—";
}

function lateDisplay(result: EvaluationResult, id: string): string {
  const permille = result.policy.earlyPermille;
  if (!hasLatePhase(permille)) {
    return "成果分なし";
  }
  const p = result.participants.find((x) => x.participantId === id);
  const line = p?.lines.find((l) => l.phase === "late");
  if (!line) {
    return "—";
  }
  if (line.status === "settled") {
    if (line.paidAmount === 0) {
      return "0円";
    }
    return formatYen(line.paidAmount);
  }
  return lateCellLabel(line);
}

export function ResearchCompareTable() {
  const { scenario, baselineResult, stagedResult } = useResearch();
  const labels = scenario.researchOnly.strategyLabels;

  return (
    <>
      <p className="mb-2 text-[12px] font-semibold text-text">
        研究用の分類は報酬の計算に影響しません。
      </p>
      <ul className="space-y-3 md:hidden" aria-label="参加者ごとの報酬の内訳">
        {PARTICIPANT_ORDER.map((id) => {
          const b = baselineResult.participants.find((p) => p.participantId === id)!;
          const s = stagedResult.participants.find((p) => p.participantId === id)!;
          const evidence = evidenceNoteForParticipant(id);
          return (
            <li
              key={id}
              className="rounded-md border border-line bg-card p-3 text-[13px]"
            >
              <p className="font-bold text-text">
                {id} · 研究用の分類 {strategyLabel(labels, id)}
              </p>
              {evidence ? (
                <p className="mt-1 text-[12px] font-semibold text-text">{evidence}</p>
              ) : null}
              <div className="mt-3 grid gap-3">
                <div>
                  <p className="text-[12px] font-bold text-text">活動100%</p>
                  <p className="tabular-nums text-text">
                    差引額 {formatYen(b.netUtility)}
                  </p>
                </div>
                <div>
                  <p className="text-[12px] font-bold text-text">現在のルール</p>
                  <p className="tabular-nums text-text">
                    活動分 {lineAmount(stagedResult, id, "early")} · 成果分{" "}
                    {lateDisplay(stagedResult, id)}
                  </p>
                  <p className="tabular-nums font-bold text-text">
                    差引額 {formatYen(s.netUtility)}
                  </p>
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      <div className="hidden overflow-x-auto rounded-md border border-line bg-card md:block">
        <table className="w-full border-collapse text-left text-[13px]">
          <thead className="bg-band text-[12px] font-bold text-text">
            <tr className="border-b border-line">
              <th className="px-2 py-2">参加者</th>
              <th className="px-2 py-2">
                研究用分類
                <span className="block font-semibold">（配分に未使用）</span>
              </th>
              <th className="px-2 py-2">活動100%・差引額</th>
              <th className="px-2 py-2">現在・活動分</th>
              <th className="px-2 py-2">現在・成果分</th>
              <th className="px-2 py-2">現在・差引額</th>
              <th className="px-2 py-2">評価の根拠</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {PARTICIPANT_ORDER.map((id) => {
              const b = baselineResult.participants.find(
                (p) => p.participantId === id,
              )!;
              const s = stagedResult.participants.find(
                (p) => p.participantId === id,
              )!;
              const evidence = evidenceNoteForParticipant(id);
              return (
                <tr key={id}>
                  <td className="px-2 py-2 font-bold text-text">{id}</td>
                  <td className="px-2 py-2 text-text">
                    {strategyLabel(labels, id)}
                  </td>
                  <td className="px-2 py-2 tabular-nums font-bold text-text">
                    {formatYen(b.netUtility)}
                  </td>
                  <td className="px-2 py-2 tabular-nums text-text">
                    {lineAmount(stagedResult, id, "early")}
                  </td>
                  <td className="px-2 py-2 text-text">
                    {lateDisplay(stagedResult, id)}
                  </td>
                  <td className="px-2 py-2 tabular-nums font-bold text-text">
                    {formatYen(s.netUtility)}
                  </td>
                  <td className="px-2 py-2 text-[12px] font-semibold text-text">
                    {evidence ?? "—"}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}