import type {
  AsOfMonth,
  LinkCandidate,
  TimelineActionEvent,
  TimelineEvent,
  TimelineOutcomeEvent,
} from "../domain";
import { timelineAt } from "./timeline";

function compareCandidates(a: LinkCandidate, b: LinkCandidate): number {
  if (a.recordedMonth !== b.recordedMonth) {
    return a.recordedMonth - b.recordedMonth;
  }
  return a.participantId.localeCompare(b.participantId);
}

function actionForOutcome(
  outcome: TimelineOutcomeEvent,
  actions: TimelineActionEvent[],
): TimelineActionEvent | undefined {
  const eligible = actions.filter(
    (action) =>
      action.participantId === outcome.participantId &&
      action.recordedMonth <= outcome.recordedMonth,
  );
  if (eligible.length === 0) {
    return undefined;
  }

  return eligible
    .slice()
    .sort((a, b) => {
      if (a.recordedMonth !== b.recordedMonth) {
        return b.recordedMonth - a.recordedMonth;
      }
      return a.id.localeCompare(b.id);
    })[0];
}

/** asOf までに見える記録から、成果と行動の候補を出す。金額は計算しない。 */
export function linkCandidatesAt(
  events: TimelineEvent[],
  asOf: AsOfMonth,
): LinkCandidate[] {
  const visible = timelineAt(events, asOf);
  const actions = visible.filter(
    (event): event is TimelineActionEvent => event.kind === "action",
  );
  const outcomes = visible.filter(
    (event): event is TimelineOutcomeEvent => event.kind === "outcome",
  );

  const candidates: LinkCandidate[] = [];

  for (const outcome of outcomes) {
    const action = actionForOutcome(outcome, actions);
    if (action === undefined) {
      continue;
    }

    candidates.push({
      id: `candidate:${outcome.id}:${action.id}`,
      outcomeId: outcome.id,
      actionId: action.id,
      participantId: outcome.participantId,
      recordedMonth: outcome.recordedMonth,
      status: "candidate",
      basis: {
        sameParticipant: true,
        actionRecordedMonth: action.recordedMonth,
        outcomeRecordedMonth: outcome.recordedMonth,
      },
    });
  }

  return candidates.sort(compareCandidates);
}