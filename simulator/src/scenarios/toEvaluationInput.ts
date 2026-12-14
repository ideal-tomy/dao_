import type { AsOfMonth, EvaluationInput, PolicyParams } from "../domain";
import type { SkillTransferScenario } from "./types";

export function scenarioToEvaluationInput(
  scenario: SkillTransferScenario,
  options: {
    asOf: AsOfMonth;
    earlyPermille: number;
    poolBudget?: number;
    ratePerPoint?: number;
    proxyPointsCap?: number | null;
  },
): EvaluationInput {
  const policy: PolicyParams = {
    ratePerPoint: options.ratePerPoint ?? scenario.ratePerPoint,
    poolBudget: options.poolBudget ?? scenario.poolBudget,
    earlyPermille: options.earlyPermille,
    outcomeObservationMonth: scenario.outcomeObservationMonth,
    proxyPointsCap: options.proxyPointsCap ?? null,
  };

  return {
    participants: scenario.participants.map((p) => ({
      id: p.id,
      role: p.role,
      proxyPoints: p.proxyPoints,
      actionCost: p.actionCost,
      exitMonth: p.exitMonth,
    })),
    observations: scenario.observations.map((o) => ({
      participantId: o.participantId,
      observedMonth: o.observedMonth,
      confirmedOutcomePoints: o.confirmedOutcomePoints,
    })),
    policy,
    asOf: options.asOf,
  };
}