import {
  PERMILLE_FULL,
  type EvaluationInput,
  type EvaluationResult,
  type LedgerLine,
  type ParticipantEvaluation,
  type TrancheSummary,
} from "../domain";
import { membershipAt } from "./membership";
import { observationsVisibleAt, outcomeForParticipant } from "./observations";
import { roundPermille } from "./round";

function settleTranche(
  lines: Array<{ participantId: string; scheduled: number }>,
  balance: number,
  phase: "early" | "late",
  outcomeByParticipant?: Map<string, number>,
): {
  ledgerLines: LedgerLine[];
  paidTotal: number;
  remaining: number;
  failed: boolean;
} {
  const scheduledTotal = lines.reduce((sum, row) => sum + row.scheduled, 0);
  if (scheduledTotal > balance) {
    return {
      ledgerLines: lines.map((row) => ({
        participantId: row.participantId,
        phase,
        scheduledAmount: row.scheduled,
        paidAmount: 0,
        status: "unallocated",
        outcomePoints:
          phase === "late"
            ? outcomeByParticipant?.get(row.participantId)
            : undefined,
      })),
      paidTotal: 0,
      remaining: balance,
      failed: true,
    };
  }

  return {
    ledgerLines: lines.map((row) => ({
      participantId: row.participantId,
      phase,
      scheduledAmount: row.scheduled,
      paidAmount: row.scheduled,
      status: "settled",
      outcomePoints:
        phase === "late"
          ? outcomeByParticipant?.get(row.participantId)
          : undefined,
    })),
    paidTotal: scheduledTotal,
    remaining: balance - scheduledTotal,
    failed: false,
  };
}

function cappedProxyPoints(
  proxyPoints: number,
  cap: number | null | undefined,
): number {
  if (cap === null || cap === undefined) {
    return proxyPoints;
  }
  return Math.min(proxyPoints, cap);
}

export function evaluate(input: EvaluationInput): EvaluationResult {
  const { participants, observations, policy, asOf } = input;
  const latePermille = PERMILLE_FULL - policy.earlyPermille;
  const hasLatePhase = latePermille > 0;
  const proxyCap = policy.proxyPointsCap;

  const visibleObservations = observationsVisibleAt(observations, asOf);
  const outcomeByParticipant = new Map<string, number>();
  if (hasLatePhase && asOf >= policy.outcomeObservationMonth) {
    for (const p of participants) {
      const o = outcomeForParticipant(
        visibleObservations,
        p.id,
        policy.outcomeObservationMonth,
      );
      if (o !== undefined) {
        outcomeByParticipant.set(p.id, o);
      }
    }
  }

  const earlyRows = participants.map((p) => ({
    participantId: p.id,
    scheduled: roundPermille(
      policy.ratePerPoint,
      policy.earlyPermille,
      cappedProxyPoints(p.proxyPoints, proxyCap),
    ),
  }));

  let balance = policy.poolBudget;
  const earlyTranche = settleTranche(earlyRows, balance, "early");
  balance = earlyTranche.remaining;

  const allLines: LedgerLine[] = [...earlyTranche.ledgerLines];
  const tranches: TrancheSummary[] = [
    {
      phase: "early",
      scheduledTotal: earlyRows.reduce((s, r) => s + r.scheduled, 0),
      paidTotal: earlyTranche.paidTotal,
      failed: earlyTranche.failed,
    },
  ];

  if (hasLatePhase) {
    if (asOf < policy.outcomeObservationMonth) {
      for (const p of participants) {
        allLines.push({
          participantId: p.id,
          phase: "late",
          scheduledAmount: null,
          paidAmount: 0,
          status: "pending",
        });
      }
      tranches.push({
        phase: "late",
        scheduledTotal: 0,
        paidTotal: 0,
        failed: false,
      });
    } else {
      const lateRows: Array<{ participantId: string; scheduled: number }> = [];
      for (const participant of participants) {
        const outcomePoints = outcomeByParticipant.get(participant.id);
        if (outcomePoints === undefined) {
          allLines.push({
            participantId: participant.id,
            phase: "late",
            scheduledAmount: null,
            paidAmount: 0,
            status: "pending",
          });
          continue;
        }
        lateRows.push({
          participantId: participant.id,
          scheduled: roundPermille(
            policy.ratePerPoint,
            latePermille,
            outcomePoints,
          ),
        });
      }
      const lateTranche = settleTranche(
        lateRows,
        balance,
        "late",
        outcomeByParticipant,
      );
      balance = lateTranche.remaining;
      allLines.push(...lateTranche.ledgerLines);
      tranches.push({
        phase: "late",
        scheduledTotal: lateRows.reduce((s, r) => s + r.scheduled, 0),
        paidTotal: lateTranche.paidTotal,
        failed: lateTranche.failed,
      });
    }
  }

  const participantResults: ParticipantEvaluation[] = participants.map((p) => {
    const lines = allLines.filter((l) => l.participantId === p.id);
    const settledTotal = lines
      .filter((l) => l.status === "settled")
      .reduce((s, l) => s + l.paidAmount, 0);
    return {
      participantId: p.id,
      role: p.role,
      proxyPoints: p.proxyPoints,
      actionCost: p.actionCost,
      membershipStatus: membershipAt(p, asOf),
      settledTotal,
      netUtility: settledTotal - p.actionCost,
      lines,
    };
  });

  const byId = new Map(
    participantResults.map((r) => [r.participantId, r.netUtility]),
  );

  return {
    asOf,
    policy,
    poolRemaining: balance,
    tranches,
    participants: participantResults,
    compareNetUtilityBA:
      (byId.get("B") ?? 0) - (byId.get("A") ?? 0),
    compareNetUtilityDA:
      (byId.get("D") ?? 0) - (byId.get("A") ?? 0),
  };
}