import type { EvaluationResult } from "@/domain";
import { formatSignedYen, formatYen } from "@/features/simulator/experience/format";

const LATE_CONFIRMATION_IDS = ["A", "C", "E"] as const;
const EARLY_CASH_IDS = ["B", "D"] as const;

function earlyPaid(result: EvaluationResult, id: string): number {
  const p = result.participants.find((x) => x.participantId === id);
  const line = p?.lines.find((l) => l.phase === "early");
  return line?.status === "settled" ? line.paidAmount : 0;
}

function netOf(result: EvaluationResult, id: string): number {
  return (
    result.participants.find((p) => p.participantId === id)?.netUtility ?? 0
  );
}

export function buildSideEffects(
  maintain: EvaluationResult,
  proposed: EvaluationResult,
): string[] {
  const lines: string[] = [];

  for (const id of LATE_CONFIRMATION_IDS) {
    const delta = netOf(proposed, id) - netOf(maintain, id);
    if (delta !== 0) {
      lines.push(
        `${id}さんの差引額の増減は${formatSignedYen(delta)}です。`,
      );
    }
  }

  for (const id of EARLY_CASH_IDS) {
    const deltaEarly = earlyPaid(proposed, id) - earlyPaid(maintain, id);
    if (deltaEarly !== 0) {
      lines.push(
        `${id}さんの活動分の増減は${formatSignedYen(deltaEarly)}です。`,
      );
    }
  }

  if (lines.length === 0) {
    lines.push(
      "A・C・Eさんの差引額とB・Dさんの活動分に変化はありません。",
    );
  }

  lines.push(
    `予算残高（変更前 → 変更後） ${formatYen(maintain.poolRemaining)} → ${formatYen(proposed.poolRemaining)}`,
  );

  return lines;
}