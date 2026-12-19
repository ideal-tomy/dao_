import type {
  AsOfMonth,
  EvaluationInput,
  EvaluationResult,
  PolicyParams,
  ScenarioObservation,
  ScenarioParticipant,
  TimelineEvent,
} from "../domain";
import { evaluate } from "./evaluate";
import { timelineAt } from "./timeline";

function participantsFromVisible(
  visible: TimelineEvent[],
): ScenarioParticipant[] {
  const exits = new Map(
    visible
      .filter((event) => event.kind === "exit")
      .map((event) => [event.participantId, event.recordedMonth]),
  );

  return visible
    .filter((event) => event.kind === "action")
    .map((action) => ({
      id: action.participantId,
      role: action.role,
      proxyPoints: action.proxyPoints,
      actionCost: action.actionCost,
      exitMonth: exits.get(action.participantId),
    }));
}

function observationsFromVisible(
  visible: TimelineEvent[],
): ScenarioObservation[] {
  return visible
    .filter((event) => event.kind === "outcome")
    .map((outcome) => ({
      participantId: outcome.participantId,
      observedMonth: outcome.recordedMonth,
      confirmedOutcomePoints: outcome.confirmedOutcomePoints,
    }));
}

/** 時点までに見える記録だけから、評価エンジンの入力を作る。紐づけは金額に使わない。 */
export function evaluationInputFromTimeline(
  events: TimelineEvent[],
  asOf: AsOfMonth,
  policy: PolicyParams,
): EvaluationInput {
  const visible = timelineAt(events, asOf);
  return {
    participants: participantsFromVisible(visible),
    observations: observationsFromVisible(visible),
    policy,
    asOf,
  };
}

export function evaluateFromTimeline(
  events: TimelineEvent[],
  asOf: AsOfMonth,
  policy: PolicyParams,
): EvaluationResult {
  return evaluate(evaluationInputFromTimeline(events, asOf, policy));
}
