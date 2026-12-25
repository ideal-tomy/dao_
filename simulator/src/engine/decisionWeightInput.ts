import type {
  AsOfMonth,
  CurrentRulesApplication,
  DecisionWeightInput,
  ValidityAppeal,
} from "../domain";
import { appealsAt } from "./appeals";
import { applyCurrentRules } from "./applyCurrentRules";
import type { TimelineEvent } from "../domain";
import type { PolicyParams } from "../domain";

/** 確認済み貢献を、次の判断の重みの入力へまとめる。票数へは変換しない。 */
export function decisionWeightInputsAt(
  events: TimelineEvent[],
  appeals: ValidityAppeal[],
  asOf: AsOfMonth,
  policy: PolicyParams,
): DecisionWeightInput[] {
  const { application } = applyCurrentRules(events, asOf, policy);
  return decisionWeightInputsFromApplication(application, appeals);
}

/** 現行ルールで載った後期だけから重み入力を作る。試験や段2の記録の再利用用。 */
export function decisionWeightInputsFromApplication(
  application: CurrentRulesApplication,
  appeals: ValidityAppeal[],
): DecisionWeightInput[] {
  const visibleAppeals = appealsAt(appeals, application.asOf);
  const appealsByParticipant = new Map<string, string[]>();

  for (const appeal of visibleAppeals) {
    const list = appealsByParticipant.get(appeal.participantId) ?? [];
    list.push(appeal.id);
    appealsByParticipant.set(appeal.participantId, list);
  }

  for (const list of appealsByParticipant.values()) {
    list.sort((a, b) => a.localeCompare(b));
  }

  return application.lateOutcomeAttributions
    .map((attribution) => ({
      participantId: attribution.participantId,
      asOf: application.asOf,
      actionId: attribution.actionId,
      outcomeId: attribution.outcomeId,
      outcomePoints: attribution.outcomePoints,
      appealIds: appealsByParticipant.get(attribution.participantId) ?? [],
    }))
    .sort((a, b) => a.participantId.localeCompare(b.participantId));
}

export function applicationForWeightAt(
  events: TimelineEvent[],
  asOf: AsOfMonth,
  policy: PolicyParams,
): CurrentRulesApplication {
  return applyCurrentRules(events, asOf, policy).application;
}