import type {
  AsOfMonth,
  CurrentRulesApplication,
  CurrentRulesEvaluation,
  EvaluationInput,
  EvaluationResult,
  LateOutcomeAttribution,
  PolicyParams,
  ScenarioObservation,
  ScenarioParticipant,
  TimelineEvent,
  TimelineOutcomeEvent,
} from "../domain";
import { evaluate } from "./evaluate";
import { linkCandidatesAt } from "./linkCandidates";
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

/** 候補を通して、後期に載せる観測だけを作る。候補の無い成果は載せない。 */
export function observationsFromCurrentRules(
  events: TimelineEvent[],
  asOf: AsOfMonth,
): { observations: ScenarioObservation[]; attributions: LateOutcomeAttribution[] } {
  const visible = timelineAt(events, asOf);
  const outcomesById = new Map(
    visible
      .filter((event): event is TimelineOutcomeEvent => event.kind === "outcome")
      .map((outcome) => [outcome.id, outcome]),
  );
  const candidates = linkCandidatesAt(events, asOf);
  const usedOutcomes = new Set<string>();
  const observations: ScenarioObservation[] = [];
  const attributions: LateOutcomeAttribution[] = [];

  for (const candidate of candidates) {
    if (usedOutcomes.has(candidate.outcomeId)) {
      continue;
    }
    const outcome = outcomesById.get(candidate.outcomeId);
    if (outcome === undefined) {
      continue;
    }

    usedOutcomes.add(candidate.outcomeId);
    observations.push({
      participantId: candidate.participantId,
      observedMonth: outcome.recordedMonth,
      confirmedOutcomePoints: outcome.confirmedOutcomePoints,
    });
    attributions.push({
      outcomeId: outcome.id,
      actionId: candidate.actionId,
      participantId: candidate.participantId,
      observedMonth: outcome.recordedMonth,
      outcomePoints: outcome.confirmedOutcomePoints,
    });
  }

  observations.sort((a, b) => a.participantId.localeCompare(b.participantId));
  return { observations, attributions };
}

export function evaluationInputFromCurrentRules(
  events: TimelineEvent[],
  asOf: AsOfMonth,
  policy: PolicyParams,
): EvaluationInput {
  const visible = timelineAt(events, asOf);
  const { observations } = observationsFromCurrentRules(events, asOf);
  return {
    participants: participantsFromVisible(visible),
    observations,
    policy,
    asOf,
  };
}

export function applyCurrentRules(
  events: TimelineEvent[],
  asOf: AsOfMonth,
  policy: PolicyParams,
): { input: EvaluationInput; application: CurrentRulesApplication } {
  const visible = timelineAt(events, asOf);
  const { observations, attributions } = observationsFromCurrentRules(events, asOf);
  const candidates = linkCandidatesAt(events, asOf);
  const input: EvaluationInput = {
    participants: participantsFromVisible(visible),
    observations,
    policy,
    asOf,
  };
  return {
    input,
    application: {
      asOf,
      policy,
      source: "rule-based-mock",
      humanReviewedEachCase: false,
      candidateCount: candidates.length,
      lateOutcomeAttributions: attributions,
    },
  };
}

export function evaluateWithCurrentRules(
  events: TimelineEvent[],
  asOf: AsOfMonth,
  policy: PolicyParams,
): EvaluationResult {
  return evaluate(evaluationInputFromCurrentRules(events, asOf, policy));
}

export function evaluateCurrentRules(
  events: TimelineEvent[],
  asOf: AsOfMonth,
  policy: PolicyParams,
): CurrentRulesEvaluation {
  const { input, application } = applyCurrentRules(events, asOf, policy);
  return {
    result: evaluate(input),
    application,
  };
}