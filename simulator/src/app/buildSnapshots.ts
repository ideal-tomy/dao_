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
  futureCoefficientsFromApplication,
  linkCandidatesAt,
  type FutureCoefficientRow,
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
  futureCoefficients: FutureCoefficientRow[];
};

export function buildTimelineSnapshots(
  events: TimelineEvent[],
  asOfMonths: readonly number[],
  policy: PolicyParams,
  appeals: ValidityAppeal[] = [],
): TimelineSnapshot[] {
  return asOfMonths.map((asOf) => {
    const { input, application } = applyCurrentRules(events, asOf, policy);
    const visible = timelineAt(events, asOf);
    const participantIds = [
      ...new Set(
        visible
          .filter((event) => event.kind === "action")
          .map((event) => event.participantId),
      ),
    ].sort((a, b) => a.localeCompare(b));
    return {
      asOf,
      events: visible,
      candidates: linkCandidatesAt(events, asOf),
      evaluation: evaluate(input),
      application,
      appeals: appealsAt(appeals, asOf),
      weightInputs: decisionWeightInputsAt(events, appeals, asOf, policy),
      futureCoefficients: futureCoefficientsFromApplication(
        application,
        participantIds,
      ),
    };
  });
}