import type { AsOfMonth, EvaluationInput, EvaluationResult, PolicyParams, TimelineEvent } from "../domain";
import {
  evaluateWithCurrentRules,
  evaluationInputFromCurrentRules,
} from "./applyCurrentRules";

/** 時点までに見える記録から評価入力を作る。後期の O は候補を通して載せる。 */
export function evaluationInputFromTimeline(
  events: TimelineEvent[],
  asOf: AsOfMonth,
  policy: PolicyParams,
): EvaluationInput {
  return evaluationInputFromCurrentRules(events, asOf, policy);
}

export function evaluateFromTimeline(
  events: TimelineEvent[],
  asOf: AsOfMonth,
  policy: PolicyParams,
): EvaluationResult {
  return evaluateWithCurrentRules(events, asOf, policy);
}
