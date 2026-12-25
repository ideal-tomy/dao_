import type {
  CurrentRulesApplication,
  DecisionWeightInput,
  EvaluationResult,
  LinkCandidate,
  PolicyParams,
  TimelineEvent,
  ValidityAppeal,
} from "@/domain";
import {
  appealsAt,
  applyCurrentRules,
  decisionWeightInputsAt,
  linkCandidatesAt,
} from "@/engine";
import { evaluate } from "@/engine/evaluate";
import { timelineAt } from "@/engine/timeline";

export type TimelineSnapshot = {
  asOf: number;
  events: TimelineEvent[];
  candidates: LinkCandidate[];
  evaluation: EvaluationResult;
  application: CurrentRulesApplication;
  appeals: ValidityAppeal[];
  weightInputs: DecisionWeightInput[];
};

export function buildTimelineSnapshots(
  events: TimelineEvent[],
  asOfMonths: readonly number[],
  policy: PolicyParams,
  appeals: ValidityAppeal[] = [],
): TimelineSnapshot[] {
  return asOfMonths.map((asOf) => {
    const { input, application } = applyCurrentRules(events, asOf, policy);
    return {
      asOf,
      events: timelineAt(events, asOf),
      candidates: linkCandidatesAt(events, asOf),
      evaluation: evaluate(input),
      application,
      appeals: appealsAt(appeals, asOf),
      weightInputs: decisionWeightInputsAt(events, appeals, asOf, policy),
    };
  });
}