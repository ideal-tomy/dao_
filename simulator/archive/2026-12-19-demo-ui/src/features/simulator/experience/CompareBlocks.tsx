"use client";

import type { EvaluationResult } from "@/domain";
import { PARTICIPANT_ORDER } from "./copy";
import { formatYen } from "./format";
import { hasLatePhase, lateCellLabel } from "./ledgerDisplay";

function earlyPaid(result: EvaluationResult, id: string): number {
  const p = result.participants.find((x) => x.participantId === id);
  const line = p?.lines.find((l) => l.phase === "early");
  return line?.status === "settled" ? line.paidAmount : 0;
}

function lateLabel(result: EvaluationResult, id: string): string {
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

export function CompareBlocks({
  baseline,
  staged,
}: {
  baseline: EvaluationResult;
  staged: EvaluationResult;
}) {
  return (
    <ul className="space-y-3 md:hidden" aria-label="5人の報酬と差引額">
      {PARTICIPANT_ORDER.map((id) => {
        const b = baseline.participants.find((p) => p.participantId === id)!;
        const s = staged.participants.find((p) => p.participantId === id)!;
        return (
          <li
            key={id}
            className="rounded-md border border-line bg-card p-3 text-[13px]"
          >
            <p className="font-bold text-text">{id}</p>
            <div className="mt-3 space-y-3">
              <div>
                <p className="text-[12px] font-bold text-text">活動100%</p>
                <dl className="mt-1 space-y-1">
                  <div className="flex justify-between gap-2">
                    <dt className="font-semibold text-text">活動分</dt>
                    <dd className="tabular-nums font-bold text-text">
                      {formatYen(earlyPaid(baseline, id))}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="font-semibold text-text">差引額</dt>
                    <dd className="tabular-nums font-bold text-text">
                      {formatYen(b.netUtility)}
                    </dd>
                  </div>
                </dl>
              </div>
              <div className="border-t border-line pt-3">
                <p className="text-[12px] font-bold text-text">活動30%</p>
                <dl className="mt-1 space-y-1">
                  <div className="flex justify-between gap-2">
                    <dt className="font-semibold text-text">活動分</dt>
                    <dd className="tabular-nums font-bold text-text">
                      {formatYen(earlyPaid(staged, id))}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="font-semibold text-text">成果分</dt>
                    <dd className="font-bold text-text">{lateLabel(staged, id)}</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="font-semibold text-text">合計</dt>
                    <dd className="tabular-nums font-bold text-text">
                      {formatYen(s.settledTotal)}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="font-semibold text-text">差引額</dt>
                    <dd className="tabular-nums font-bold text-text">
                      {formatYen(s.netUtility)}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}