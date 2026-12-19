import type { AsOfMonth, TimelineEvent, TimelineEventKind } from "../domain";

const KIND_ORDER: Record<TimelineEventKind, number> = {
  action: 0,
  exit: 1,
  outcome: 2,
  link: 3,
};

function compareEvents(a: TimelineEvent, b: TimelineEvent): number {
  if (a.recordedMonth !== b.recordedMonth) {
    return a.recordedMonth - b.recordedMonth;
  }
  if (KIND_ORDER[a.kind] !== KIND_ORDER[b.kind]) {
    return KIND_ORDER[a.kind] - KIND_ORDER[b.kind];
  }
  return a.participantId.localeCompare(b.participantId);
}

/** asOf より後の記録は返さない。金額は計算しない。 */
export function timelineAt(
  events: TimelineEvent[],
  asOf: AsOfMonth,
): TimelineEvent[] {
  return events
    .filter((event) => event.recordedMonth <= asOf)
    .slice()
    .sort(compareEvents);
}
